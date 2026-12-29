export class InputHandler {
  constructor() {
    this.keys = new Set();

    this._onKeyDown = (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  isDown(code) {
    return this.keys.has(code);
  }

  getHorizontalAxis() {
    let x = 0;
    if (this.isDown('ArrowLeft') || this.isDown('KeyA')) x -= 1;
    if (this.isDown('ArrowRight') || this.isDown('KeyD')) x += 1;
    return x;
  }

  isJumpPressed() {
    return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW');
  }

  isInteractPressed() {
    return this.isDown('KeyE') || this.isDown('Enter');
  }

  isChimePressed() {
    return this.isDown('KeyC');
  }

  isRespawnPressed() {
    return this.isDown('KeyR');
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
