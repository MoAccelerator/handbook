"""Build both handbook PDFs and package the tracked proposal source files."""

import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source"


def main():
    for cmd in (
        ["bun", "install", "--frozen-lockfile"],
        ["bun", "run", "check"],
        ["bun", "run", "pdf"],
    ):
        subprocess.run(cmd, cwd=SOURCE, check=True)

    files = subprocess.check_output(["git", "ls-files", "-z"], cwd=SOURCE)
    paths = [Path(os.fsdecode(f)) for f in files.split(b"\0") if f]
    if not paths or Path("product.circuit.tsx") not in paths:
        raise RuntimeError("Run this script from a checkout with the source files tracked.")

    with tempfile.TemporaryDirectory(dir=HERE) as temp:
        archive = Path(temp) / "Product-Proposal-Kit.zip"
        with ZipFile(archive, "w", compression=ZIP_DEFLATED, compresslevel=7) as kit:
            for path in paths:
                kit.write(SOURCE / path, Path("product-proposal-kit") / path)
        with ZipFile(archive) as kit:
            if kit.testzip() is not None:
                raise RuntimeError("Source archive failed verification.")
        shutil.copyfile(SOURCE / "product-proposals.pdf", HERE / "Product-Proposals.pdf")
        shutil.copyfile(SOURCE / "CH-NEMA17.pdf", HERE / "CH-NEMA17.pdf")
        archive.replace(HERE / archive.name)


if __name__ == "__main__":
    main()
