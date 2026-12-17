"""Submit a single Meshy remesh job or resume it for an Anything World export.

Keep the reservation even after a timeout. Reuse the existing credential, asset
download, and self-contained GLB checks. Never log the signed CDN response.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

from meshy_jobs import (
    BUILD_ROOT, JobError, atomic_json, download_file, exclusive_json, glb_self_contained,
    now, number, safe_api, task_lock, valid_id,
)

ENDPOINT = "/openapi/v1/remesh"


def submit(root: Path, source: str, target: int) -> None:
    marker = root / "submission-marker.json"
    receipt = root / "receipt.json"
    if marker.exists() or receipt.exists():
        raise JobError("ALREADY_RESERVED_NO_RESUBMISSION")
    preflight = safe_api("GET", "/openapi/v1/balance")
    balance = preflight.get("balance") if isinstance(preflight, dict) else None
    if not number(balance) or balance == 0:
        raise JobError("BALANCE_PREFLIGHT_FAILED")
    payload = {
        "input_task_id": source, "target_formats": ["glb"], "topology": "triangle",
        "target_polycount": target, "alpha_thumbnail": True,
    }
    exclusive_json(marker, {
        "created_at": now(), "endpoint": ENDPOINT, "source_task_id": source,
        "target_polycount": target, "balance_before": balance, "post_attempts": 1,
    })
    try:
        response = safe_api("POST", ENDPOINT, payload)
        task_id = response.get("result") if isinstance(response, dict) else None
        if not valid_id(task_id):
            raise JobError("INVALID_TASK_ID")
        exclusive_json(receipt, {"task_id": task_id, "received_at": now()})
    except Exception:
        raise JobError("SUBMISSION_UNKNOWN_NO_RESUBMISSION") from None
    print(json.dumps({"status": "SUBMITTED", "task_id": task_id}))


def resume(root: Path, command: str, source: str, target: int) -> None:
    marker = json.loads((root / "submission-marker.json").read_text(encoding="utf8"))
    if marker["source_task_id"] != source or marker["target_polycount"] != target:
        raise JobError("JOB_PARAMETERS_CHANGED")
    task_id = json.loads((root / "receipt.json").read_text(encoding="utf8"))["task_id"]
    if not valid_id(task_id):
        raise JobError("INVALID_TASK_ID")
    result_path = root / "task-result.json"
    result = (safe_api("GET", f"{ENDPOINT}/{task_id}") if command == "poll"
              else json.loads(result_path.read_text(encoding="utf8")))
    if not isinstance(result, dict) or result.get("id") != task_id:
        raise JobError("TASK_RESPONSE_INVALID")
    if command == "poll":
        atomic_json(result_path, result)
        print(json.dumps({k: result.get(k) for k in ("status", "progress", "consumed_credits")}))
        return
    if result.get("status") != "SUCCEEDED":
        raise JobError("TASK_NOT_SUCCEEDED")
    url = (result.get("model_urls") or {}).get("glb")
    if not isinstance(url, str):
        raise JobError("ASSET_URL_REJECTED")
    suffix = "15k" if target == 15000 else str(target)
    asset = root / f"nava-cat-anythingworld-{suffix}.glb"
    pending = asset.with_suffix(".glb.pending")
    download_file(url, pending, 100 * 1024 * 1024)
    glb_self_contained(pending)
    os.replace(pending, asset)
    print(json.dumps({"status": "DOWNLOADED", "path": str(asset), "bytes": asset.stat().st_size}))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=("submit", "poll", "download"))
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--source-task-id", required=True)
    parser.add_argument("--target-polycount", type=int, default=15000)
    args = parser.parse_args()
    root = args.root.resolve()
    allowed = BUILD_ROOT.resolve()
    if root == allowed or not root.is_relative_to(allowed):
        parser.error("ROOT_MUST_BE_INSIDE_NAVA_BUILD")
    if any((p / ".git").exists() for p in (root, *root.parents)):
        parser.error("TASK_DIRECTORY_MUST_BE_OUTSIDE_GIT")
    if not valid_id(args.source_task_id) or not 4000 <= args.target_polycount <= 20000:
        parser.error("INVALID_SOURCE_TASK_OR_POLYCOUNT")
    if args.command == "submit":
        root.mkdir(parents=True, exist_ok=True)
    with task_lock(root):
        if args.command == "submit":
            submit(root, args.source_task_id, args.target_polycount)
        else:
            resume(root, args.command, args.source_task_id, args.target_polycount)


if __name__ == "__main__":
    try:
        main()
    except JobError as error:
        raise SystemExit(str(error)) from None
    except (KeyError, OSError, TypeError, ValueError, AttributeError):
        raise SystemExit("RECHECK_LOCAL_JOB_EVIDENCE") from None
