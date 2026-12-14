"""100% Offline Pure-Python ISO/IEC 18004 QR Code Generator (SVG output).

Supports Byte mode, Error Correction Level M, Versions 1-10 (up to 213 UTF-8 bytes)
with ZERO external packages and ZERO network calls.
"""

from __future__ import annotations

from dataclasses import dataclass


# ---------------------------------------------------------------------------
# GF(256) Arithmetic (primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 = 0x11D)
# ---------------------------------------------------------------------------

_GF_EXP = [0] * 512
_GF_LOG = [0] * 256


def _init_gf_tables() -> None:
    x = 1
    for i in range(255):
        _GF_EXP[i] = x
        _GF_LOG[x] = i
        x <<= 1
        if x & 0x100:
            x ^= 0x11D
    for i in range(255, 512):
        _GF_EXP[i] = _GF_EXP[i - 255]


_init_gf_tables()


def _gf_mul(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return _GF_EXP[_GF_LOG[a] + _GF_LOG[b]]


def _rs_generator_poly(degree: int) -> list[int]:
    poly = [1]
    for i in range(degree):
        root = _GF_EXP[i]
        nxt = [0] * (len(poly) + 1)
        for j, coef in enumerate(poly):
            nxt[j] ^= coef
            nxt[j + 1] ^= _gf_mul(coef, root)
        poly = nxt
    return poly


def _rs_remainder(data: list[int], ec_count: int) -> list[int]:
    gen = _rs_generator_poly(ec_count)
    rem = [0] * ec_count
    for byte in data:
        factor = byte ^ rem[0]
        rem = rem[1:] + [0]
        if factor:
            for j in range(ec_count):
                rem[j] ^= _gf_mul(gen[j + 1], factor)
    return rem


# ---------------------------------------------------------------------------
# ISO/IEC 18004 Table 9 — Error Correction Level M (Versions 1-10)
# ---------------------------------------------------------------------------


@dataclass(frozen=True)
class _VersionSpec:
    version: int
    total_data_cw: int
    ec_cw_per_block: int
    blocks_g1: int
    data_cw_g1: int
    blocks_g2: int
    data_cw_g2: int
    align_centers: tuple[int, ...]

    @property
    def size(self) -> int:
        return 4 * self.version + 17

    @property
    def count_bits(self) -> int:
        return 8 if self.version <= 9 else 16

    @property
    def max_byte_capacity(self) -> int:
        return (self.total_data_cw * 8 - 4 - self.count_bits) // 8


_VERSION_SPECS_M: tuple[_VersionSpec, ...] = (
    _VersionSpec(1, 16, 10, 1, 16, 0, 0, ()),
    _VersionSpec(2, 28, 16, 1, 28, 0, 0, (6, 18)),
    _VersionSpec(3, 44, 26, 1, 44, 0, 0, (6, 22)),
    _VersionSpec(4, 64, 18, 2, 32, 0, 0, (6, 26)),
    _VersionSpec(5, 86, 24, 2, 43, 0, 0, (6, 30)),
    _VersionSpec(6, 108, 16, 4, 27, 0, 0, (6, 34)),
    _VersionSpec(7, 124, 18, 4, 31, 0, 0, (6, 22, 38)),
    _VersionSpec(8, 154, 22, 2, 38, 2, 39, (6, 24, 42)),
    _VersionSpec(9, 182, 22, 3, 36, 2, 37, (6, 26, 46)),
    _VersionSpec(10, 216, 26, 4, 43, 1, 44, (6, 28, 50)),
)


def _select_version(byte_len: int) -> _VersionSpec:
    for spec in _VERSION_SPECS_M:
        if byte_len <= spec.max_byte_capacity:
            return spec
    raise ValueError(
        f"Payload too long for QR Versions 1-10 EC-M ({byte_len} bytes; max {_VERSION_SPECS_M[-1].max_byte_capacity})."
    )


def _encode_data_codewords(payload: bytes, spec: _VersionSpec) -> list[int]:
    bits: list[int] = []

    def append_bits(value: int, length: int) -> None:
        for shift in range(length - 1, -1, -1):
            bits.append((value >> shift) & 1)

    # Byte mode indicator: 0100
    append_bits(0b0100, 4)
    append_bits(len(payload), spec.count_bits)
    for b in payload:
        append_bits(b, 8)

    capacity_bits = spec.total_data_cw * 8
    # Terminator (up to 4 zero bits)
    term_len = min(4, capacity_bits - len(bits))
    append_bits(0, term_len)
    # Pad to byte boundary
    while len(bits) % 8 != 0:
        bits.append(0)

    codewords: list[int] = []
    for i in range(0, len(bits), 8):
        val = 0
        for b in bits[i : i + 8]:
            val = (val << 1) | b
        codewords.append(val)

    # Pad codewords alternating 0xEC, 0x11
    pad_bytes = (0xEC, 0x11)
    pad_idx = 0
    while len(codewords) < spec.total_data_cw:
        codewords.append(pad_bytes[pad_idx & 1])
        pad_idx += 1

    return codewords


def _interleave_with_ec(data_cw: list[int], spec: _VersionSpec) -> list[int]:
    data_blocks: list[list[int]] = []
    ec_blocks: list[list[int]] = []
    offset = 0

    for _ in range(spec.blocks_g1):
        blk = data_cw[offset : offset + spec.data_cw_g1]
        offset += spec.data_cw_g1
        data_blocks.append(blk)
        ec_blocks.append(_rs_remainder(blk, spec.ec_cw_per_block))

    for _ in range(spec.blocks_g2):
        blk = data_cw[offset : offset + spec.data_cw_g2]
        offset += spec.data_cw_g2
        data_blocks.append(blk)
        ec_blocks.append(_rs_remainder(blk, spec.ec_cw_per_block))

    interleaved: list[int] = []
    max_data_len = max(len(b) for b in data_blocks)
    for col in range(max_data_len):
        for blk in data_blocks:
            if col < len(blk):
                interleaved.append(blk[col])

    for col in range(spec.ec_cw_per_block):
        for ec in ec_blocks:
            interleaved.append(ec[col])

    return interleaved


def _compute_format_bits(mask: int) -> int:
    """Compute 15-bit BCH(15,5) format information for EC Level M (00) + mask (0..7)."""
    ec_level_bits = 0b00  # Level M
    data = (ec_level_bits << 3) | (mask & 0b111)
    rem = data << 10
    for i in range(14, 9, -1):
        if (rem >> i) & 1:
            rem ^= 0x537 << (i - 10)
    return ((data << 10) | rem) ^ 0x5412


def _compute_version_bits(version: int) -> int:
    """Compute 18-bit Golay(18,6) version information for Versions >= 7."""
    rem = version << 12
    for i in range(17, 11, -1):
        if (rem >> i) & 1:
            rem ^= 0x1F25 << (i - 12)
    return (version << 12) | rem


def _write_format_bits(modules: list[list[bool]], size: int, fmt_bits: int) -> None:
    def bit(pos: int) -> bool:
        return bool((fmt_bits >> pos) & 1)

    # Copy 1 around top-left finder
    tl_coords = (
        (8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
        (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8),
    )
    for idx, (r, c) in enumerate(tl_coords):
        modules[r][c] = bit(14 - idx)

    # Copy 2: bottom-left vertical (bits 14..8) & top-right horizontal (bits 7..0)
    for idx in range(7):
        modules[size - 1 - idx][8] = bit(14 - idx)
    for idx in range(8):
        modules[8][size - 8 + idx] = bit(7 - idx)


def _mask_condition(mask: int, r: int, c: int) -> bool:
    if mask == 0:
        return (r + c) % 2 == 0
    if mask == 1:
        return r % 2 == 0
    if mask == 2:
        return c % 3 == 0
    if mask == 3:
        return (r + c) % 3 == 0
    if mask == 4:
        return ((r // 2) + (c // 3)) % 2 == 0
    if mask == 5:
        return ((r * c) % 2) + ((r * c) % 3) == 0
    if mask == 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 == 0
    return (((r + c) % 2) + ((r * c) % 3)) % 2 == 0


def _penalty_score(modules: list[list[bool]]) -> int:
    """Evaluate ISO/IEC 18004 Section 7.8.3.1 mask penalty rules 1-4."""
    size = len(modules)
    score = 0

    # Rule 1: 5+ consecutive same-colored modules in rows and columns
    for r in range(size):
        run_color = modules[r][0]
        run_len = 1
        for c in range(1, size):
            if modules[r][c] == run_color:
                run_len += 1
            else:
                if run_len >= 5:
                    score += 3 + (run_len - 5)
                run_color = modules[r][c]
                run_len = 1
        if run_len >= 5:
            score += 3 + (run_len - 5)

    for c in range(size):
        run_color = modules[0][c]
        run_len = 1
        for r in range(1, size):
            if modules[r][c] == run_color:
                run_len += 1
            else:
                if run_len >= 5:
                    score += 3 + (run_len - 5)
                run_color = modules[r][c]
                run_len = 1
        if run_len >= 5:
            score += 3 + (run_len - 5)

    # Rule 2: 2x2 blocks of the same color
    for r in range(size - 1):
        row0 = modules[r]
        row1 = modules[r + 1]
        for c in range(size - 1):
            val = row0[c]
            if val == row0[c + 1] == row1[c] == row1[c + 1]:
                score += 3

    # Rule 3: Finder-like 1:1:3:1:1 patterns adjacent to 4 light modules
    pat_a = (True, False, True, True, True, False, True, False, False, False, False)
    pat_b = (False, False, False, False, True, False, True, True, True, False, True)
    for r in range(size):
        row = modules[r]
        for c in range(size - 10):
            seg = tuple(row[c : c + 11])
            if seg == pat_a or seg == pat_b:
                score += 40
    for c in range(size):
        col = [modules[r][c] for r in range(size)]
        for r in range(size - 10):
            seg = tuple(col[r : r + 11])
            if seg == pat_a or seg == pat_b:
                score += 40

    # Rule 4: Dark/light ratio balance
    dark = sum(1 for row in modules for cell in row if cell)
    total = size * size
    percent_diff = abs((dark * 100) / total - 50.0)
    score += int(percent_diff // 5) * 10

    return score


def encode_qr_matrix(data: str) -> list[list[bool]]:
    """Encode a UTF-8 string into an ISO/IEC 18004 QR Code boolean matrix (EC Level M)."""
    if not data:
        raise ValueError("QR code data must be non-empty.")

    payload = data.encode("utf-8")
    spec = _select_version(len(payload))
    size = spec.size

    data_cw = _encode_data_codewords(payload, spec)
    full_cw = _interleave_with_ec(data_cw, spec)

    modules = [[False] * size for _ in range(size)]
    is_func = [[False] * size for _ in range(size)]

    def set_func(r: int, c: int, val: bool) -> None:
        modules[r][c] = val
        is_func[r][c] = True

    # 1. Finder patterns + 1-module white separators
    for r0, c0 in ((0, 0), (0, size - 7), (size - 7, 0)):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                r, c = r0 + dr, c0 + dc
                if 0 <= r < size and 0 <= c < size:
                    if dr in (-1, 7) or dc in (-1, 7):
                        set_func(r, c, False)
                    else:
                        dist = max(abs(dr - 3), abs(dc - 3))
                        set_func(r, c, dist != 2)

    # 2. Alignment patterns
    for cr in spec.align_centers:
        for cc in spec.align_centers:
            # Skip positions overlapping the 3 finder patterns
            if (cr <= 8 and cc <= 8) or (cr <= 8 and cc >= size - 9) or (cr >= size - 9 and cc <= 8):
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    set_func(cr + dr, cc + dc, max(abs(dr), abs(dc)) != 1)

    # 3. Timing patterns
    for i in range(8, size - 8):
        set_func(6, i, i % 2 == 0)
        set_func(i, 6, i % 2 == 0)

    # 4. Fixed dark module
    set_func(4 * spec.version + 9, 8, True)

    # 5. Reserve format info areas
    for idx in range(9):
        if idx != 6:
            is_func[8][idx] = True
            is_func[idx][8] = True
    for idx in range(7):
        is_func[size - 1 - idx][8] = True
    for idx in range(8):
        is_func[8][size - 8 + idx] = True

    # 6. Version info (Versions >= 7)
    if spec.version >= 7:
        v_bits = _compute_version_bits(spec.version)
        for i in range(18):
            val = bool((v_bits >> i) & 1)
            a = size - 11 + (i % 3)
            b = i // 3
            set_func(b, a, val)
            set_func(a, b, val)

    # 7. Place codeword bits in standard upward/downward zigzag
    bit_stream: list[bool] = []
    for cw in full_cw:
        for shift in range(7, -1, -1):
            bit_stream.append(bool((cw >> shift) & 1))

    bit_idx = 0
    upward = True
    col = size - 1
    while col > 0:
        if col == 6:  # Skip vertical timing pattern column
            col -= 1
        rows = range(size - 1, -1, -1) if upward else range(size)
        for r in rows:
            for dc in (0, -1):
                c = col + dc
                if not is_func[r][c]:
                    modules[r][c] = bit_stream[bit_idx] if bit_idx < len(bit_stream) else False
                    bit_idx += 1
        upward = not upward
        col -= 2

    # 8. Evaluate all 8 masks & pick lowest ISO penalty score
    best_matrix: list[list[bool]] | None = None
    best_score: int | None = None

    for mask in range(8):
        cand = [row[:] for row in modules]
        for r in range(size):
            for c in range(size):
                if not is_func[r][c] and _mask_condition(mask, r, c):
                    cand[r][c] = not cand[r][c]
        _write_format_bits(cand, size, _compute_format_bits(mask))
        sc = _penalty_score(cand)
        if best_score is None or sc < best_score:
            best_score = sc
            best_matrix = cand

    assert best_matrix is not None
    return best_matrix


def generate_qr_svg(
    data: str,
    *,
    module_color: str = "#122E66",
    bg_color: str = "#FFFFFF",
    quiet_zone: int = 4,
    size_px: int = 240,
) -> str:
    """Generate a crisp, scannable SVG QR Code (XMUM Navy #122E66 on white background)."""
    matrix = encode_qr_matrix(data)
    dim = len(matrix)
    total = dim + quiet_zone * 2

    # Merge contiguous horizontal dark runs per row for compact, razor-sharp SVG paths
    path_cmds: list[str] = []
    for r, row in enumerate(matrix):
        y = r + quiet_zone
        c = 0
        while c < dim:
            if row[c]:
                start = c
                while c < dim and row[c]:
                    c += 1
                run = c - start
                path_cmds.append(f"M{start + quiet_zone} {y}h{run}v1h-{run}z")
            else:
                c += 1

    path_d = "".join(path_cmds)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total} {total}" '
        f'width="{size_px}" height="{size_px}" shape-rendering="crispEdges" '
        f'role="img" aria-label="CampusFix QR Code">'
        f'<rect width="{total}" height="{total}" fill="{bg_color}"/>'
        f'<path d="{path_d}" fill="{module_color}"/>'
        f"</svg>"
    )
