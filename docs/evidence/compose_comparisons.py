from pathlib import Path

from PIL import Image, ImageDraw, ImageOps


ROOT = Path(r"C:\Users\juan\Documents\PROJETOS CODEX\MAGIC")
GENERATED = Path(
    r"C:\Users\juan\.codex\generated_images\019fd225-b2a5-7160-a3ae-07d3d41f9b4c"
)


def compose(source: Path, implementation: Path, output: Path) -> None:
    size = (720, 512)
    canvas = Image.new("RGB", (1440, 552), "#090711")
    draw = ImageDraw.Draw(canvas)
    draw.text((20, 12), "REFERENCIA", fill="#d8b4fe")
    draw.text((740, 12), "IMPLEMENTACAO", fill="#d8b4fe")

    for index, path in enumerate((source, implementation)):
        image = Image.open(path).convert("RGB")
        image = ImageOps.contain(image, size, Image.Resampling.LANCZOS)
        frame = Image.new("RGB", size, "#090711")
        frame.paste(image, ((size[0] - image.width) // 2, (size[1] - image.height) // 2))
        canvas.paste(frame, (index * 720, 40))

    canvas.save(output, optimize=True)


compose(
    GENERATED / "exec-ee515b0c-9235-408d-9843-6996c3b7df98.png",
    ROOT / "docs/evidence/home-desktop-1440.png",
    ROOT / "docs/evidence/comparison-home.png",
)
compose(
    GENERATED / "exec-99adbe57-2d28-4932-bd68-fbb8bda17403.png",
    ROOT / "docs/evidence/cards-desktop-1440.png",
    ROOT / "docs/evidence/comparison-cards.png",
)
