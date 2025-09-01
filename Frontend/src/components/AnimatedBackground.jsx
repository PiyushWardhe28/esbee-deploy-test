import React, { useEffect, useRef } from "react";

const AnimatedBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const balls = [];
        const ballCount = 80;

        class Ball {
            constructor() {
                this.radius = 5;
                this.x = Math.random() * (width - this.radius * 2) + this.radius;
                this.y = Math.random() * (height - this.radius * 2) + this.radius;
                this.vx = (Math.random() - 0.5) * 2;
                this.vy = (Math.random() - 0.5) * 2;
                this.color = "#0ABAB5";
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off walls
                if (this.x + this.radius > width || this.x - this.radius < 0) {
                    this.vx *= -1;
                }
                if (this.y + this.radius > height || this.y - this.radius < 0) {
                    this.vy *= -1;
                }
            }
        }

        for (let i = 0; i < ballCount; i++) {
            balls.push(new Ball());
        }

        const distance = (b1, b2) =>
            Math.hypot(b1.x - b2.x, b1.y - b2.y);

        const resolveCollision = (b1, b2) => {
            const dx = b2.x - b1.x;
            const dy = b2.y - b1.y;
            const distanceBetween = Math.hypot(dx, dy);

            // Normalize
            const nx = dx / distanceBetween;
            const ny = dy / distanceBetween;

            // Relative velocity
            const p = 2 * (b1.vx * nx + b1.vy * ny - b2.vx * nx - b2.vy * ny) / 2;

            // Exchange velocities (elastic collision)
            b1.vx -= p * nx;
            b1.vy -= p * ny;
            b2.vx += p * nx;
            b2.vy += p * ny;
        };

        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < balls.length; i++) {
                const b1 = balls[i];
                b1.update();
                b1.draw();

                // Check collisions with other balls
                for (let j = i + 1; j < balls.length; j++) {
                    const b2 = balls[j];
                    if (distance(b1, b2) < b1.radius + b2.radius) {
                        resolveCollision(b1, b2);
                    }
                }
            }

            requestAnimationFrame(animate);
        };

        animate();

        // Handle window resizing
        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                zIndex: -1,
                width: "100%",
                height: "100%",
            }}
        />
    );
};

export default AnimatedBackground;
