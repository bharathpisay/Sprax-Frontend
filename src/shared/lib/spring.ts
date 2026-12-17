/**
 * Damped harmonic spring integrated with fixed sub-steps (stable at any frame rate).
 * stiffness k (1/s²), damping c (1/s). Damping ratio ζ = c / (2√k).
 */
export class Spring {
  value: number;
  velocity = 0;
  target: number;
  constructor(
    initial = 0,
    public stiffness = 40,
    public damping = 11,
  ) {
    this.value = initial;
    this.target = initial;
  }

  step(dt: number) {
    const h = 1 / 240;
    let remaining = Math.min(dt, 1 / 20);
    while (remaining > 1e-6) {
      const s = Math.min(h, remaining);
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += force * s;
      this.value += this.velocity * s;
      remaining -= s;
    }
    return this.value;
  }

  snap(v = this.target) {
    this.value = v;
    this.target = v;
    this.velocity = 0;
  }

  get settled() {
    return Math.abs(this.value - this.target) < 1e-4 && Math.abs(this.velocity) < 1e-4;
  }
}
