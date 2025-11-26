import * as PIXI from 'pixi.js';
import { Particle } from './types';

export class ParticleSystem {
  private particles: Particle[] = [];

  public createParticle(x: number, y: number, color: number): void {
    this.particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      color: color,
      life: 1,
      size: Math.random() * 4 + 2,
    });
  }

  public updateAndDraw(container: PIXI.Container): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.2;
      particle.life -= 0.02;

      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      const graphics = new PIXI.Graphics();
      graphics.beginFill(particle.color, particle.life);
      graphics.drawCircle(particle.x, particle.y, particle.size);
      graphics.endFill();

      container.addChild(graphics);
    }
  }

  public clear(): void {
    this.particles = [];
  }

  public getParticles(): Particle[] {
    return [...this.particles];
  }
}
