#!/usr/bin/env python3

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:  # pragma: no cover
    yaml = None


def deep_merge(base: Any, overlay: Any) -> Any:
    if isinstance(base, dict) and isinstance(overlay, dict):
        merged = dict(base)
        for key, value in overlay.items():
            merged[key] = deep_merge(merged[key], value) if key in merged else value
        return merged
    return overlay


def canonicalize(value: Any) -> Any:
    if isinstance(value, dict):
        return {key: canonicalize(value[key]) for key in sorted(value)}
    if isinstance(value, list):
        return [canonicalize(item) for item in value]
    return value


def flatten(value: Any, prefix: str | None = None, result: dict[str, Any] | None = None) -> dict[str, Any]:
    if result is None:
        result = {}

    if isinstance(value, dict):
        if not value:
            result[prefix or "$"] = {}
        else:
            for key in sorted(value):
                child_prefix = f"{prefix}.{key}" if prefix else str(key)
                flatten(value[key], child_prefix, result)
    elif isinstance(value, list):
        if not value:
            result[prefix or "$"] = []
        else:
            for index, item in enumerate(value):
                child_prefix = f"{prefix}[{index}]" if prefix else f"[{index}]"
                flatten(item, child_prefix, result)
    else:
        result[prefix or "$"] = value

    return result


def diff_values(baseline: Any, current: Any) -> list[dict[str, Any]]:
    baseline_flat = flatten(baseline)
    current_flat = flatten(current)
    diffs: list[dict[str, Any]] = []
    for path in sorted(set(baseline_flat) | set(current_flat)):
        if baseline_flat.get(path) == current_flat.get(path):
            continue
        diffs.append(
            {
                "path": path,
                "baseline": baseline_flat.get(path),
                "current": current_flat.get(path),
            }
        )
    return diffs


def parse_path_segments(path_base: str) -> list[Any]:
    segments: list[Any] = []
    index = 0
    while index < len(path_base):
        if path_base[index] == ".":
            index += 1
            continue
        array_match = re.match(r"\[(\d+)\]", path_base[index:])
        if array_match:
            segments.append(int(array_match.group(1)))
            index += len(array_match.group(0))
            continue
        key_match = re.match(r"[^.\[]+", path_base[index:])
        if key_match:
            segments.append(key_match.group(0))
            index += len(key_match.group(0))
            continue
        raise ValueError(f"Invalid path-base syntax near '{path_base[index:]}'")
    return segments


def extract_path(data: Any, path_base: str | None) -> tuple[bool, Any]:
    if not path_base:
        return True, data

    current = data
    for segment in parse_path_segments(path_base):
        if isinstance(segment, int):
            if not isinstance(current, list) or segment >= len(current):
                return False, None
            current = current[segment]
        else:
            if not isinstance(current, dict) or segment not in current:
                return False, None
            current = current[segment]

    return True, current


def label_for(coords: dict[str, str]) -> str:
    return "/".join(
        [
            coords.get("supraenv", ""),
            coords.get("env", ""),
            coords.get("platform", ""),
            coords.get("tenant", ""),
            coords.get("slot", ""),
        ]
    )


def compact_permutation_labels(labels: list[str]) -> list[str]:
    grouped: dict[tuple[str, str, str, str], list[str]] = defaultdict(list)
    for label in labels:
        parts = label.split("/")
        prefix = tuple(parts[0:4])
        grouped[prefix].append(parts[4] if len(parts) > 4 else "")

    compacted: list[str] = []
    for prefix_parts, slots_list in grouped.items():
        slots = sorted(set(slots_list))
        prefix = "/".join(prefix_parts)
        if len(slots) == 1:
            compacted.append(f"{prefix}/{slots[0]}")
        else:
            compacted.append(f"{prefix}/{{{','.join(slots)}}}")
    return sorted(compacted)


def build_resolved_file_sets(group: list[dict[str, Any]], verbosity: str) -> list[dict[str, Any]]:
    grouped: dict[tuple[str, ...], list[dict[str, Any]]] = defaultdict(list)
    for item in group:
        grouped[tuple(item["resolvedFiles"])] .append(item)

    payloads: list[dict[str, Any]] = []
    for files, items in grouped.items():
        payload: dict[str, Any] = {
            "files": list(files),
            "permutationCount": len(items),
            "permutationPatterns": compact_permutation_labels([item["label"] for item in items]),
        }
        if verbosity in {"normal", "debug"}:
            payload["permutations"] = sorted(item["label"] for item in items)
        payloads.append(payload)

    return sorted(payloads, key=lambda item: (-item["permutationCount"], item["permutationPatterns"][0]))


def build_group_payload(group: list[dict[str, Any]], group_id: str, baseline_value: Any, index: int, options: argparse.Namespace) -> dict[str, Any]:
    representative = group[0]
    current_value = representative["resolvedValue"] if representative["pathFound"] else {"__missing__": options.path_base}
    labels = sorted(item["label"] for item in group)
    file_sets = build_resolved_file_sets(group, options.verbosity)

    payload: dict[str, Any] = {
        "groupId": group_id,
        "permutationCount": len(group),
        "permutationPatterns": compact_permutation_labels(labels),
        "pathFound": representative["pathFound"],
    }
    if options.verbosity in {"normal", "debug"}:
        payload["permutations"] = labels
    if options.verbosity == "debug" or len(file_sets) > 1 or options.verbosity == "normal":
        payload["resolvedFileSets"] = file_sets
    else:
        payload["resolvedFiles"] = representative["resolvedFiles"]
    if options.show_values or (options.verbosity == "debug" and index == 0):
        payload["resolvedValue"] = current_value
    if index != 0:
        payload["diffFromBaseline"] = diff_values(baseline_value, current_value)
    return payload


def detect_paas_root(input_path: str) -> Path:
    candidate = Path(input_path).expanduser().resolve()
    if (candidate / "deployments.yml").is_file() and (candidate / "config_paas").is_dir():
        return candidate
    repo_candidate = candidate / "paas"
    if (repo_candidate / "deployments.yml").is_file() and (repo_candidate / "config_paas").is_dir():
        return repo_candidate
    raise ValueError(f"Could not locate paas root from '{input_path}'")


def load_yaml_file(path: Path) -> Any:
    if yaml is None:
        raise ValueError("PyYAML is required to run this script. Try: python3 -m pip install pyyaml")
    try:
        content = yaml.safe_load(path.read_text())
    except yaml.YAMLError as error:
        raise ValueError(f"Invalid YAML in {path}: {error}") from error
    return content if content is not None else {}


def existing_candidate_files(config_root: Path, kind: str, coords: dict[str, str]) -> list[Path]:
    prefix = kind
    supraenv = coords.get("supraenv")
    env = coords.get("env")
    platform = coords.get("platform")
    tenant = coords.get("tenant")
    slot = coords.get("slot")

    candidates: list[str] = []
    candidates.append(f"{prefix}.yml")
    if supraenv:
        candidates.append(f"{prefix}_{supraenv}.yml")
    if supraenv and env:
        candidates.append(f"{prefix}_{supraenv}_{env}.yml")
    if supraenv and env and platform:
        candidates.append(f"{prefix}_{supraenv}_{env}_{platform}.yml")
    if slot:
        candidates.append(f"{prefix}_{slot}.yml")
    if slot and supraenv:
        candidates.append(f"{prefix}_{slot}_{supraenv}.yml")
    if slot and supraenv and env:
        candidates.append(f"{prefix}_{slot}_{supraenv}_{env}.yml")
    if slot and supraenv and env and platform:
        candidates.append(f"{prefix}_{slot}_{supraenv}_{env}_{platform}.yml")
    if tenant:
        candidates.append(f"{prefix}_{tenant}.yml")
    if tenant and supraenv:
        candidates.append(f"{prefix}_{tenant}_{supraenv}.yml")
    if tenant and supraenv and env:
        candidates.append(f"{prefix}_{tenant}_{supraenv}_{env}.yml")
    if tenant and supraenv and env and platform:
        candidates.append(f"{prefix}_{tenant}_{supraenv}_{env}_{platform}.yml")
    if tenant and slot:
        candidates.append(f"{prefix}_{tenant}_{slot}.yml")
    if tenant and slot and supraenv:
        candidates.append(f"{prefix}_{tenant}_{slot}_{supraenv}.yml")
    if tenant and slot and supraenv and env:
        candidates.append(f"{prefix}_{tenant}_{slot}_{supraenv}_{env}.yml")
    if tenant and slot and supraenv and env and platform:
        candidates.append(f"{prefix}_{tenant}_{slot}_{supraenv}_{env}_{platform}.yml")

    seen: set[str] = set()
    existing_paths: list[Path] = []
    for filename in candidates:
        if filename in seen:
            continue
        seen.add(filename)
        path = config_root / filename
        if path.exists():
            existing_paths.append(path)
    return existing_paths


def resolve_effective_yaml(paas_root: Path, kind: str, coords: dict[str, str], path_base: str | None) -> dict[str, Any]:
    config_root = paas_root / "config_paas"
    files = existing_candidate_files(config_root, kind, coords)
    merged: Any = {}
    for path in files:
        merged = deep_merge(merged, load_yaml_file(path))

    path_found, value = extract_path(merged, path_base)
    return {
        "coordinates": coords,
        "label": label_for(coords),
        "resolvedFiles": [str(path.relative_to(paas_root.parent)) for path in files],
        "resolvedRoot": merged,
        "pathFound": path_found,
        "resolvedValue": value,
    }


def permutations_from_deployments(paas_root: Path) -> list[dict[str, str]]:
    deployments = load_yaml_file(paas_root / "deployments.yml")
    permutations: list[dict[str, str]] = []
    for supraenv_entry in deployments.get("supraenvironments", []):
        supraenv = supraenv_entry["name"]
        for env_entry in supraenv_entry.get("environments", []):
            env = env_entry["name"]
            for platform_entry in env_entry.get("platforms", []):
                platform = platform_entry["name"]
                for tenant_entry in platform_entry.get("tenants", []):
                    tenant = tenant_entry["name"]
                    for slot_entry in tenant_entry.get("slots", []):
                        permutations.append(
                            {
                                "supraenv": supraenv,
                                "env": env,
                                "platform": platform,
                                "tenant": tenant,
                                "slot": slot_entry["name"],
                            }
                        )
    return permutations


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Resolve effective PaaS config locally")
    parser.add_argument("--repo-root", required=True, help="Repository root containing paas/ or the paas/ directory itself")
    parser.add_argument("--kind", choices=["configmap", "platform", "secret"], default="configmap")
    parser.add_argument("--supraenv")
    parser.add_argument("--env")
    parser.add_argument("--platform")
    parser.add_argument("--tenant")
    parser.add_argument("--slot")
    parser.add_argument("--path-base", help="Dot path or array path to filter output, e.g. studio.database or bundles[0].id")
    parser.add_argument("--all-matching", action="store_true", help="Expand permutations from deployments.yml and group identical results")
    parser.add_argument("--verbosity", choices=["compact", "normal", "debug"], default="compact")
    parser.add_argument("--variants-only", dest="variants_only", action="store_true", help="In matrix mode, omit the baseline group and return only summaries plus variants (default)")
    parser.add_argument("--include-baseline", dest="variants_only", action="store_false", help="In matrix mode, include the baseline group in groups output")
    parser.add_argument("--show-values", action="store_true", help="Include resolvedValue in grouped output too")
    parser.set_defaults(variants_only=True)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()

    try:
        paas_root = detect_paas_root(args.repo_root)
        coordinates = {
            key: value
            for key, value in {
                "supraenv": args.supraenv,
                "env": args.env,
                "platform": args.platform,
                "tenant": args.tenant,
                "slot": args.slot,
            }.items()
            if value is not None
        }

        if args.all_matching:
            permutations = [
                entry
                for entry in permutations_from_deployments(paas_root)
                if all(entry.get(key) == value for key, value in coordinates.items())
            ]
            if not permutations:
                raise ValueError("No permutations matched the provided filters.")

            resolutions = [resolve_effective_yaml(paas_root, args.kind, entry, args.path_base) for entry in permutations]
            grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
            for resolution in resolutions:
                group_key = json.dumps(canonicalize(resolution["resolvedValue"])) if resolution["pathFound"] else json.dumps({"__missing__": args.path_base})
                grouped[group_key].append(resolution)

            sorted_groups = sorted(grouped.values(), key=lambda group: (-len(group), sorted(item["label"] for item in group)[0]))
            baseline_group = sorted_groups[0]
            baseline_value = baseline_group[0]["resolvedValue"] if baseline_group[0]["pathFound"] else {"__missing__": args.path_base}

            groups = [
                build_group_payload(group, "baseline" if index == 0 else f"variant-{index}", baseline_value, index, args)
                for index, group in enumerate(sorted_groups)
            ]
            baseline_payload = groups[0]
            visible_groups = groups[1:] if args.variants_only else groups

            output: dict[str, Any] = {
                "mode": "matrix",
                "kind": args.kind,
                "pathBase": args.path_base,
                "verbosity": args.verbosity,
                "filters": coordinates,
                "totalPermutations": len(resolutions),
                "totalGroups": len(groups),
                "baselineGroupId": "baseline",
                "baselineSummary": {
                    "permutationCount": baseline_payload["permutationCount"],
                    "permutationPatterns": baseline_payload["permutationPatterns"],
                    "pathFound": baseline_payload["pathFound"],
                },
                "groups": visible_groups,
            }
        else:
            effective = resolve_effective_yaml(paas_root, args.kind, coordinates, args.path_base)
            output = {
                "mode": "single",
                "kind": args.kind,
                "pathBase": args.path_base,
                "coordinates": effective["coordinates"],
                "label": effective["label"],
                "resolvedFiles": effective["resolvedFiles"],
                "pathFound": effective["pathFound"],
                "resolvedValue": effective["resolvedValue"],
            }

        print(json.dumps(output, indent=2))
        return 0
    except ValueError as error:
        print(str(error), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
