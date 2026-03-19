/**
 * 2D向量工具类
 */
class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(other) {
        return new Vector2D(this.x + other.x, this.y + other.y);
    }

    subtract(other) {
        return new Vector2D(this.x - other.x, this.y - other.y);
    }

    multiply(scalar) {
        return new Vector2D(this.x * scalar, this.y * scalar);
    }

    divide(scalar) {
        return new Vector2D(this.x / scalar, this.y / scalar);
    }

    magnitude() {
        return Math.sqrt(this.x * x + this.y * this.y);
    }

    normalize() {
        const mag = this.magnitude();
        if (mag > 0) {
            return this.divide(mag);
        }
        return new Vector2D(0, 0);
    }

    dot(other) {
        return this.x * other.x + this.y * other.y;
    }

    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    angleTo(other) {
        return Math.atan2(other.y - this.y, other.x - this.x);
    }

    rotate(angle) {
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        return new Vector2D(
            this.x * cosA - this.y * sinA,
            this.x * sinA + this.y * cosA
        );
    }

    copy() {
        return new Vector2D(this.x, this.y);
    }

    static fromAngle(angle, magnitude = 1) {
        return new Vector2D(
            Math.cos(angle) * magnitude,
            Math.sin(angle) * magnitude
        );
    }
}
