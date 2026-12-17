"""Offline integration checks for the optional wardrobe authoring tools."""
import contextlib
import io
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest
from unittest.mock import patch

import numpy as np
from PIL import Image

import meshy_jobs as jobs
import remesh_anything_world_pilot as remesh
import segment_worn_accessory as segment


class WardrobeTools(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        # A test must never fall through to Windows credentials or the network.
        mock = patch.object(jobs, "request", side_effect=AssertionError("unexpected API call"))
        mock.start()
        self.addCleanup(mock.stop)

    def test_input_counts_and_reservations(self):
        for count in (0, 1, 5):
            with self.assertRaisesRegex(jobs.JobError, "TWO_TO_FOUR"):
                jobs.prepare_images(["nonexistent"] * count)
        with patch.object(jobs, "BUILD_ROOT", self.root):
            result = jobs.self_test(self.root / "jobs")
            self.assertEqual(result["status"], "OFFLINE_SELF_TEST_PASSED")
            self.assertEqual(result["consumed_credits"], 0)
            images = []
            for i in range(3):
                path = self.root / f"{i}.png"
                Image.new("RGB", (2, 2), (i, 0, 0)).save(path)
                images.append(path)
            records, urls = jobs.prepare_images(images)
            self.assertEqual([r["path"] for r in records], list(map(str, images)))
            self.assertEqual(len(set(urls)), 3)

    def test_expand_only_selected_surface(self):
        # Each five-triangle fan is disconnected. Four selected faces in
        # the first fan qualify, but a single hit in the second must not.
        faces = np.array([[base, base + i + 1, base + (i + 1) % 5 + 1]
                          for base in (0, 6) for i in range(5)])
        vertices = np.zeros((12, 3))
        vertices[:, 2] = 0.5
        uv = np.array([[0.1 if i in (0, 1, 2, 3, 5) else 0.9, 0.5] for i in range(10)])
        mesh = self.root / "surface.npz"
        np.savez(mesh, vertices_blender=vertices, triangles=faces,
                 triangle_loops=np.arange(30).reshape(10, 3), loop_uv=uv.repeat(3, axis=0))
        texture = self.root / "test.png"
        image = Image.new("RGB", (16, 16), "white")
        image.paste((180, 60, 240), (0, 0, 8, 16))
        image.save(texture)
        output = self.root / "mask.npz"
        argv = ["segment", "--name", "mist-beret", "--geometry", str(mesh),
                "--texture", str(texture), "--output", str(output)]
        for extra, indices in [([], [0, 1, 2, 3, 5]), (["--expand-components"], [0, 1, 2, 3, 4]),
                               (["--expand-components", "--component-hit-ratio", "0.9"], [])]:
            with patch.object(sys, "argv", argv + extra), contextlib.redirect_stdout(io.StringIO()):
                segment.main()
            with np.load(output) as data:
                self.assertEqual(np.flatnonzero(data["accessory_faces"]).tolist(), indices)
        with patch.object(sys, "argv", argv + ["--component-hit-ratio", "1.1"]), \
                contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
            segment.main()

    def test_remesh_unknown_submission_stays_reserved(self):
        with patch.object(remesh, "safe_api", side_effect=[{"balance": 100}, TimeoutError()]) as call:
            with self.assertRaisesRegex(jobs.JobError, "UNKNOWN"):
                remesh.submit(self.root, "source", 15000)
            with self.assertRaisesRegex(jobs.JobError, "ALREADY_RESERVED"):
                remesh.submit(self.root, "source", 15000)
            self.assertEqual([c.args[0] for c in call.call_args_list], ["GET", "POST"])

    def test_remesh_checks_identity_and_download(self):
        task = "aabbccdd-1234-1234-1234-000000000000"
        output = self.root / "nava-cat-anythingworld-7000.glb"
        reply = {"id": task, "status": "SUCCEEDED", "model_urls": {"glb": "https://bad.invalid/f.glb"}}
        with patch.object(remesh, "safe_api", side_effect=[{"balance": 100}, {"result": task}, reply]), \
                contextlib.redirect_stdout(io.StringIO()):
            remesh.submit(self.root, "source", 7000)
            with self.assertRaisesRegex(jobs.JobError, "PARAMETERS_CHANGED"):
                remesh.resume(self.root, "poll", "other", 7000)
            remesh.resume(self.root, "poll", "source", 7000)
            with self.assertRaisesRegex(jobs.JobError, "ASSET_URL_REJECTED"):
                remesh.resume(self.root, "download", "source", 7000)
            self.assertFalse(output.exists())
            document = json.dumps({"asset": {"version": "2.0"}}).encode()
            document += b" " * (-len(document) % 4)
            glb = struct.pack("<4sIII4s", b"glTF", 2, 20 + len(document), len(document), b"JSON") + document
            def fixture(url, target, limit):
                target.write_bytes(glb)
            with patch.object(remesh, "download_file", side_effect=fixture):
                remesh.resume(self.root, "download", "source", 7000)
            self.assertEqual(output.read_bytes(), glb)


if __name__ == "__main__":
    unittest.main()
