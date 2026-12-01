"""Peptide mode reads and writes in batches: the output must not depend on
the batch size."""

import peptide_main as pm

ROWS = [
    ("v1", "ACDNGKLM"),
    ("v2", ""),
    ("v3", "MWNGSDGQ"),
    ("v4", "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK"),
    ("v5", "DPNGMC"),
]


def _write_input(path, rows):
    path.write_text("variantKey\tsequence aa\n" + "".join(f"{k}\t{s}\n" for k, s in rows))


def _run(tmp_path, rows, block_bytes, name):
    inp = tmp_path / "in.tsv"
    out = tmp_path / name
    _write_input(inp, rows)
    pm.run(str(inp), str(out), True, [], [], block_bytes=block_bytes)
    return out.read_bytes()


def test_output_independent_of_batch_size(tmp_path):
    whole = _run(tmp_path, ROWS, pm.READ_BLOCK_BYTES, "whole.tsv")
    for block_bytes in (1, 16, 40):
        assert _run(tmp_path, ROWS, block_bytes, f"b{block_bytes}.tsv") == whole


def test_header_only_input(tmp_path):
    out = _run(tmp_path, [], pm.READ_BLOCK_BYTES, "empty.tsv")
    assert out == b"variantKey\tpeptide_aa\tliabilities_summary\tdevelopability_risk\tdevelopability_cost\n"


def test_missing_trailing_newline(tmp_path):
    inp = tmp_path / "in.tsv"
    inp.write_text("variantKey\tsequence aa\nv1\tACDNGK\nv2\tMMM")
    a, b = tmp_path / "a.tsv", tmp_path / "b.tsv"
    pm.run(str(inp), str(a), True, [], [], block_bytes=8)
    pm.run(str(inp), str(b), True, [], [])
    assert a.read_bytes() == b.read_bytes()
    assert a.read_text().count("\n") == 3
