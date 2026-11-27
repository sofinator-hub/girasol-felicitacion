
import json
import math
import os

import numpy as np


# ============================================================
# CONFIGURATION
# ============================================================

OUTPUT_PATH = os.path.join(
    os.path.dirname(__file__),
    "..",
    "public",
    "sunflower-animation.json",
)

PETAL_COUNT_OUTER = 18
PETAL_COUNT_INNER = 14
SEED_COUNT = 1400

CENTER_RADIUS = 0.48

PETAL_LENGTH_OUTER = 1.85
PETAL_LENGTH_INNER = 1.42

PETAL_WIDTH_OUTER = 0.46
PETAL_WIDTH_INNER = 0.36

# Low polygon resolution: large visible crystal planes.
PETAL_SEGMENTS = 12
WIDTH_SEGMENTS = 6

STEM_SEGMENTS = 42
STEM_RADIAL_SEGMENTS = 10

ANIMATION_DURATION = 9.0
FRAME_RATE = 24
FRAME_COUNT = int(ANIMATION_DURATION * FRAME_RATE) + 1

TIMELINE = {
    "stem_start": 0.0,
    "stem_duration": 1.65,

    "leaves_start": 1.15,
    "leaves_duration": 1.05,

    "outer_petals_start": 2.0,
    "outer_petals_interval": 0.145,
    "outer_petal_duration": 0.62,

    "inner_petals_start": 4.65,
    "inner_petals_interval": 0.145,
    "inner_petal_duration": 0.58,

    "center_start": 7.25,
    "center_duration": 1.45,
}


# ============================================================
# HELPERS
# ============================================================

def clamp(value, minimum=0.0, maximum=1.0):
    return float(np.clip(value, minimum, maximum))


def smootherstep(value):
    value = clamp(value)
    return value ** 3 * (
        value * (value * 6.0 - 15.0) + 10.0
    )


def serialize_array(array):
    return np.asarray(array, dtype=float).tolist()


def timeline_progress(time, start, duration):
    return smootherstep((time - start) / duration)


# ============================================================
# CRYSTALLINE PETAL SHAPE
# ============================================================

def petal_width_profile(t):
    """
    Rounded botanical silhouette.
    Wide shoulders and a soft rounded tip.
    """

    t = clamp(t)

    base = math.sin(math.pi * (t ** 0.78)) ** 0.48
    shoulder = 0.90 + 0.10 * math.sin(math.pi * t)

    return base * shoulder


def petal_surface(t, side, length, width):
    """
    Produces the position of a point on a broad,
    angular, three-dimensional crystal petal.
    """

    profile = petal_width_profile(t)

    current_width = width * profile

    x = side * current_width
    y = length * t

    # Raised center and gently curved tip.
    center_z = (
        0.13 * math.sin(math.pi * t)
        + 0.075 * t * t
    )

    # Deep but controlled concavity.
    cup = (
        0.105
        * side ** 2
        * math.sin(math.pi * t)
    )

    # Large crystalline planes.
    ridge = (
        0.055
        * math.cos(side * math.pi)
        * math.sin(math.pi * t)
    )

    # Alternating polygonal facets.
    facet = (
        0.035
        * math.sin(math.pi * t)
        * math.cos(side * math.pi * 2.0)
    )

    z = center_z + cup + ridge + facet

    return np.array([x, y, z], dtype=float)


def generate_petal_geometry(length, width, crown):
    """
    Creates a triangulated crystalline petal.

    Each triangle receives independent vertices.
    This preserves flat normals and visible polygon faces
    when the geometry is rendered in Three.js.
    """

    base_vertices = []
    base_uvs = []

    for i in range(PETAL_SEGMENTS + 1):
        t = i / PETAL_SEGMENTS

        for j in range(WIDTH_SEGMENTS + 1):
            side = 2.0 * j / WIDTH_SEGMENTS - 1.0

            point = petal_surface(
                t,
                side,
                length,
                width,
            )

            base_vertices.append(point.tolist())
            base_uvs.append([
                j / WIDTH_SEGMENTS,
                t,
            ])

    triangles = []

    for i in range(PETAL_SEGMENTS):
        for j in range(WIDTH_SEGMENTS):
            a = i * (WIDTH_SEGMENTS + 1) + j
            b = a + WIDTH_SEGMENTS + 1

            if (i + j) % 2 == 0:
                triangles.extend([
                    (a, b, a + 1),
                    (b, b + 1, a + 1),
                ])
            else:
                triangles.extend([
                    (a, b, b + 1),
                    (a, b + 1, a + 1),
                ])

    # Duplicate vertices per triangle.
    # This prevents neighboring faces from sharing normals.
    vertices = []
    uvs = []
    indices = []

    for triangle in triangles:
        face_index = len(vertices)

        for vertex_index in triangle:
            vertices.append(base_vertices[vertex_index])
            uvs.append(base_uvs[vertex_index])

        indices.extend([
            face_index,
            face_index + 1,
            face_index + 2,
        ])

    return {
        "vertices": vertices,
        "uvs": uvs,
        "indices": indices,
        "length": length,
        "width": width,
        "crown": crown,
    }


# ============================================================
# PETAL DISTRIBUTION
# ============================================================

def generate_petals():

    petals = []

    outer_geometry = generate_petal_geometry(
        PETAL_LENGTH_OUTER,
        PETAL_WIDTH_OUTER,
        "outer",
    )

    inner_geometry = generate_petal_geometry(
        PETAL_LENGTH_INNER,
        PETAL_WIDTH_INNER,
        "inner",
    )

    # Outer layer.
    for i in range(PETAL_COUNT_OUTER):

        angle = (
            2.0 * math.pi * i / PETAL_COUNT_OUTER
        )

        petals.append({
            "id": f"outer_{i}",
            "crown": "outer",
            "angle": angle,
            "radius": CENTER_RADIUS * 0.73,
            "color": "#F0B83F",
            "sequence": i,
            "start": (
                TIMELINE["outer_petals_start"]
                + i * TIMELINE["outer_petals_interval"]
            ),
            "duration": TIMELINE["outer_petal_duration"],
        })

    # Inner layer.
    for i in range(PETAL_COUNT_INNER):

        angle = (
            2.0 * math.pi * i / PETAL_COUNT_INNER
            + math.pi / PETAL_COUNT_INNER
        )

        petals.append({
            "id": f"inner_{i}",
            "crown": "inner",
            "angle": angle,
            "radius": CENTER_RADIUS * 0.55,
            "color": "#FFD36B",
            "sequence": i,
            "start": (
                TIMELINE["inner_petals_start"]
                + i * TIMELINE["inner_petals_interval"]
            ),
            "duration": TIMELINE["inner_petal_duration"],
        })

    return petals, outer_geometry, inner_geometry


# ============================================================
# STEM GEOMETRY
# ============================================================

def generate_stem():

    vertices = []
    indices = []

    height = 3.45
    radius = 0.075

    for i in range(STEM_SEGMENTS + 1):

        t = i / STEM_SEGMENTS

        y = -height * t

        x_offset = 0.12 * math.sin(t * math.pi)

        current_radius = radius * (1.0 - 0.20 * t)

        for j in range(STEM_RADIAL_SEGMENTS):

            angle = (
                2.0 * math.pi * j / STEM_RADIAL_SEGMENTS
            )

            x = (
                x_offset
                + current_radius * math.cos(angle)
            )

            z = current_radius * math.sin(angle)

            vertices.append([x, y, z])

    for i in range(STEM_SEGMENTS):

        for j in range(STEM_RADIAL_SEGMENTS):

            a = i * STEM_RADIAL_SEGMENTS + j

            b = (
                i * STEM_RADIAL_SEGMENTS
                + (j + 1) % STEM_RADIAL_SEGMENTS
            )

            c = (
                (i + 1) * STEM_RADIAL_SEGMENTS
                + j
            )

            d = (
                (i + 1) * STEM_RADIAL_SEGMENTS
                + (j + 1) % STEM_RADIAL_SEGMENTS
            )

            indices.extend([
                a, c, b,
                b, c, d,
            ])

    return {
        "vertices": serialize_array(vertices),
        "indices": indices,
        "height": height,
    }


# ============================================================
# LEAF GEOMETRY
# ============================================================

def generate_leaf(length=1.15, width=0.38):

    vertices = []
    indices = []

    longitudinal = 32
    transversal = 12

    for i in range(longitudinal + 1):

        t = i / longitudinal

        profile = math.sin(math.pi * t) ** 0.75

        center_x = 0.06 * math.sin(t * math.pi)
        center_y = length * t

        for j in range(transversal + 1):

            u = 2.0 * j / transversal - 1.0

            x = center_x + u * width * profile
            y = center_y

            z = (
                0.075
                * math.sin(math.pi * t)
                * (1.0 - u * u)
            )

            vertices.append([x, y, z])

    for i in range(longitudinal):

        for j in range(transversal):

            a = i * (transversal + 1) + j
            b = a + transversal + 1

            indices.extend([
                a, b, a + 1,
                b, b + 1, a + 1,
            ])

    return {
        "vertices": serialize_array(vertices),
        "indices": indices,
        "length": length,
        "width": width,
    }


def generate_leaves():

    geometry = generate_leaf()

    return [
        {
            "id": "leaf-left",
            "geometry": geometry,
            "position": [-0.02, -1.35, 0.0],
            "rotation": [0.0, 0.0, -0.92],
            "scale": 1.0,
            "color": "#438C55",
        },
        {
            "id": "leaf-right",
            "geometry": geometry,
            "position": [0.02, -2.15, 0.0],
            "rotation": [0.0, 0.0, 0.95],
            "scale": 0.85,
            "color": "#5AA765",
        },
    ]


# ============================================================
# BLACK SUNFLOWER CENTER AND SEEDS
# ============================================================

def generate_seeds():

    seeds = []

    golden_angle = math.pi * (
        3.0 - math.sqrt(5.0)
    )

    for i in range(SEED_COUNT):

        radius = (
            math.sqrt((i + 0.5) / SEED_COUNT)
            * CENTER_RADIUS
        )

        angle = i * golden_angle

        x = math.cos(angle) * radius
        y = math.sin(angle) * radius

        z = (
            0.035
            + 0.012 * (
                1.0 - radius / CENTER_RADIUS
            )
        )

        size = 0.014 + (i % 7) * 0.0015

        variation = (i % 13) / 13.0

        seeds.append({
            "position": [x, y, z],
            "size": size,
            "variation": variation,
        })

    return seeds


# ============================================================
# ANIMATION
# ============================================================

def generate_animation(petals):

    frames = []

    for frame_index in range(FRAME_COUNT):

        time = frame_index / FRAME_RATE

        stem_progress = timeline_progress(
            time,
            TIMELINE["stem_start"],
            TIMELINE["stem_duration"],
        )

        leaves_progress = timeline_progress(
            time,
            TIMELINE["leaves_start"],
            TIMELINE["leaves_duration"],
        )

        center_progress = timeline_progress(
            time,
            TIMELINE["center_start"],
            TIMELINE["center_duration"],
        )

        frame_petals = []

        for petal in petals:

            local_progress = timeline_progress(
                time,
                petal["start"],
                petal["duration"],
            )

            scale = 0.001 + 0.999 * local_progress

            fold = 0.30 * (1.0 - local_progress)

            frame_petals.append({
                "fold": float(fold),
                "scale": float(scale),
                "progress": float(local_progress),
            })

        frames.append({
            "time": float(time),
            "progress": float(time / ANIMATION_DURATION),
            "stemProgress": float(stem_progress),
            "leafProgress": float(leaves_progress),
            "centerProgress": float(center_progress),
            "petals": frame_petals,
        })

    return frames


# ============================================================
# BUILD JSON
# ============================================================

def main():

    print("\nGenerating new geometric crystalline sunflower...\n")

    petals, outer_geometry, inner_geometry = generate_petals()

    stem = generate_stem()
    leaves = generate_leaves()
    seeds = generate_seeds()

    animation = generate_animation(petals)

    petal_metadata = []

    for petal in petals:

        petal_metadata.append({
            "id": petal["id"],
            "crown": petal["crown"],
            "angle": float(petal["angle"]),
            "radius": float(petal["radius"]),
            "color": petal["color"],
            "sequence": petal["sequence"],
            "start": float(petal["start"]),
            "duration": float(petal["duration"]),
        })

    result = {

        "metadata": {
            "name": "Geometric Crystal Sunflower",
            "version": 5,
            "petal_count": len(petals),
            "seed_count": len(seeds),
            "frame_count": FRAME_COUNT,
            "duration": ANIMATION_DURATION,
            "frame_rate": FRAME_RATE,
            "geometry": "flat_shaded_geometric_crystal",
        },

        "geometry": {
            "petal_outer": outer_geometry,
            "petal_inner": inner_geometry,
            "stem": stem,
            "leaves": leaves[0]["geometry"],
        },

        "petals": petal_metadata,

        "center": {
            "radius": CENTER_RADIUS,
            "seeds": seeds,
        },

        "stem": stem,
        "leaves": leaves,

        "timeline": TIMELINE,

        "animation": {
            "duration": ANIMATION_DURATION,
            "frameRate": FRAME_RATE,
            "frames": animation,
        },
    }

    output_directory = os.path.dirname(
        os.path.abspath(OUTPUT_PATH)
    )

    os.makedirs(output_directory, exist_ok=True)

    with open(
        OUTPUT_PATH,
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            result,
            file,
            ensure_ascii=False,
            separators=(",", ":"),
        )

    print("Sunflower generated successfully.")
    print(f"Petals: {len(petals)}")
    print(f"Seeds: {len(seeds)}")
    print(f"Frames: {FRAME_COUNT}")
    print(f"Duration: {ANIMATION_DURATION}s")
    print(f"Output: {os.path.abspath(OUTPUT_PATH)}")


if __name__ == "__main__":
    main()
