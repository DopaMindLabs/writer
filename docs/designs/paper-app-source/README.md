# Paper app boards: source

The Python scripts that build the 182 boards in [`../paper-app/`](../paper-app/README.md).

1. `bash setup.sh` fetches the icon and font packages, builds every board into
   `/tmp/paper-app/out/project/` and checks them. It must end with `problems: 0`.
2. Edit the scripts here, not the finished boards, then run `setup.sh` again.
3. With `chrome-headless-shell` on the path, run `python3 shots.py b` in `/tmp/paper-app/gen/` to
   take the pictures, then `WRITER=<path to this repository> python3 repo.py` to replace
   `docs/designs/paper-app/`.

- `core.py`: shared styles, icons and the board wrapper. `b1.py` to `b9k.py`: the boards.
  `b9k.py` draws the menu of each tool and runs last.
- `art.py`, `art2.py`, `art3.py`, `art4.py`, `micro.py`: draw the pictures in `art/`.
