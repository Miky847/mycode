// ============================================================================
// js/geometry.js — Chuyển đổi tọa độ, tính điểm biên, đường cong & điểm uốn
// ============================================================================

    function clientToCanvas(clientX, clientY) {
      const svg = document.getElementById('diagram-svg');
      const rect = svg.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - state.viewport.x) / state.viewport.scale,
        y: (sy - state.viewport.y) / state.viewport.scale
      };
    }

    function isLayerVisible(layerId) {
      const layer = state.layers.find(l => l.id === layerId);
      return layer ? layer.visible : true;
    }

    function isLayerLocked(layerId) {
      const layer = state.layers.find(l => l.id === layerId);
      return layer ? layer.locked : false;
    }

    // Compute intersection point from entity center toward a target point so arrows terminate cleanly on entity border
    function getEntityPerimeterPoint(entity, targetPt) {
      const cx = entity.x;
      const cy = entity.y;
      const dx = targetPt.x - cx;
      const dy = targetPt.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return { x: cx, y: cy };

      const bw = (entity.borderWidth !== undefined && Number.isFinite(Number(entity.borderWidth)))
        ? Math.max(0, Math.min(50, Number(entity.borderWidth)))
        : 3.5;
      const rx = (entity.width || 74) / 2 + bw / 2 + 4;
      const ry = (entity.height || 74) / 2 + bw / 2 + 4;
      // Hình đã xoay: tính điểm chạm biên trong hệ cục bộ rồi xoay ngược trở lại hệ canvas.
      const rotRad = (Number(entity.rotation) || 0) * Math.PI / 180;
      const cosR = Math.cos(rotRad), sinR = Math.sin(rotRad);
      const ldx = dx * cosR + dy * sinR;
      const ldy = -dx * sinR + dy * cosR;
      const ux = ldx / dist;
      const uy = ldy / dist;
      let lx, ly;
      if (entity.shape === 'rect') {
        const tx = ux !== 0 ? Math.abs(rx / ux) : Infinity;
        const ty = uy !== 0 ? Math.abs(ry / uy) : Infinity;
        const t = Math.min(tx, ty);
        lx = ux * t; ly = uy * t;
      } else {
        // Ellipse / Circle / Polygon radius approximation
        const r = (rx * ry) / Math.hypot(ry * ux, rx * uy);
        lx = ux * r; ly = uy * r;
      }
      return { x: cx + lx * cosR - ly * sinR, y: cy + lx * sinR + ly * cosR };
    }

    function linkRouteOf(link) {
      if (link && (link.route === 'curve' || link.route === 'straight' || link.route === 'elbow')) return link.route;
      return (link && link.curved === false) ? 'straight' : 'curve';
    }
    // Elbow routing: bậc thang góc vuông giữa từng cặp điểm liên tiếp (không dùng điểm uốn chi tiết)
    function getElbowPoints(points) {
      if (!points || points.length < 2) return ptsCopy(points);
      function ptsCopy(p) { return (p || []).map((q) => ({ x: q.x, y: q.y })); }
      const out = [{ x: points[0].x, y: points[0].y }];
      const push = (x, y) => {
        const last = out[out.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 0.01) out.push({ x, y });
      };
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        if (Math.abs(a.x - b.x) < 0.01 || Math.abs(a.y - b.y) < 0.01) { push(b.x, b.y); continue; }
        if (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)) {
          const mx = (a.x + b.x) / 2;
          push(mx, a.y); push(mx, b.y);
        } else {
          const my = (a.y + b.y) / 2;
          push(a.x, my); push(b.x, my);
        }
        push(b.x, b.y);
      }
      return out;
    }
    // Né nhãn chồng lấn: đẩy các hộp nhãn ra khỏi nhau và khỏi vật cản cố định (chỉ dời nhãn)
    function anbResolveLabelOverlaps(labels, obstacles) {
      let anyMoved = false;
      const overlapOf = (a, b) => {
        const ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y);
        return ox > 0 && oy > 0 ? { ox, oy } : null;
      };
      for (let iter = 0; iter < 24; iter++) {
        let moved = false;
        for (let i = 0; i < labels.length; i++) {
          for (let j = i + 1; j < labels.length; j++) {
            const a = labels[i], b = labels[j], ov = overlapOf(a, b);
            if (!ov) continue;
            moved = true; anyMoved = true;
            if (ov.ox <= ov.oy) {
              const push = ov.ox / 2 + 1, sgn = a.x <= b.x ? -1 : 1;
              a.x += sgn * push; b.x -= sgn * push;
            } else {
              const push = ov.oy / 2 + 1, sgn = a.y <= b.y ? -1 : 1;
              a.y += sgn * push; b.y -= sgn * push;
            }
          }
        }
        labels.forEach((a) => {
          (obstacles || []).forEach((o) => {
            const ov = overlapOf(a, o);
            if (!ov) return;
            moved = true; anyMoved = true;
            if (ov.ox <= ov.oy) {
              const push = ov.ox + 2, sgn = a.x >= o.x ? 1 : -1;
              a.x += sgn * push;
            } else {
              const push = ov.oy + 2, sgn = a.y >= o.y ? 1 : -1;
              a.y += sgn * push;
            }
          });
        });
        if (!moved) break;
      }
      return anyMoved;
    }

    // Smooth Catmull-Rom to Cubic Bezier SVG path so curves pass smoothly through every waypoint
    function buildSmoothPath(points, curved = true) {
      if (!points || points.length === 0) return '';
      if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
      if (!curved || points.length === 2) {
        return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      }

      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      const tension = 0.28; // Smooth organic curve without overshoot

      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i === 0 ? 0 : i - 1];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

        const cp1x = p1.x + (p2.x - p0.x) * tension;
        const cp1y = p1.y + (p2.y - p0.y) * tension;
        const cp2x = p2.x - (p3.x - p1.x) * tension;
        const cp2y = p2.y - (p3.y - p1.y) * tension;

        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return d;
    }

    function getLinkFullPoints(link) {
      const src = state.entities.find(e => e.id === link.source);
      const tgt = state.entities.find(e => e.id === link.target);
      if (!src || !tgt) return [];

      const wps = Array.isArray(link.waypoints) ? link.waypoints : [];
      const firstRef = wps.length > 0 ? wps[0] : { x: tgt.x, y: tgt.y };
      const lastRef = wps.length > 0 ? wps[wps.length - 1] : { x: src.x, y: src.y };

      const startPt = getEntityPerimeterPoint(src, firstRef);
      const endPt = getEntityPerimeterPoint(tgt, lastRef);

      return [startPt, ...wps, endPt];
    }

    function getPolylineMidpointAndAngle(points) {
      if (points.length === 0) return { x: 0, y: 0, angle: 0 };
      if (points.length === 1) return { x: points[0].x, y: points[0].y, angle: 0 };

      let totalLen = 0;
      const segs = [];
      for (let i = 0; i < points.length - 1; i++) {
        const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
        segs.push({ p1: points[i], p2: points[i + 1], len });
        totalLen += len;
      }
      const half = totalLen / 2;
      let acc = 0;
      for (const s of segs) {
        if (acc + s.len >= half && s.len > 0) {
          const t = (half - acc) / s.len;
          const x = s.p1.x + (s.p2.x - s.p1.x) * t;
          const y = s.p1.y + (s.p2.y - s.p1.y) * t;
          let angle = (Math.atan2(s.p2.y - s.p1.y, s.p2.x - s.p1.x) * 180) / Math.PI;
          if (angle > 90) angle -= 180;
          if (angle < -90) angle += 180;
          return { x, y, angle };
        }
        acc += s.len;
      }
      const last = segs[segs.length - 1];
      return { x: (last.p1.x + last.p2.x) / 2, y: (last.p1.y + last.p2.y) / 2, angle: 0 };
    }

    // Find best insertion index when double-clicking along a link to insert a new waypoint
    function findBestWaypointInsertIndex(points, clickPt) {
      if (points.length <= 2) return 0;
      let bestIdx = 0;
      let minDist = Infinity;
      for (let i = 0; i < points.length - 1; i++) {
        const d = pointToSegmentDistance(clickPt, points[i], points[i + 1]);
        if (d < minDist) {
          minDist = d;
          bestIdx = i; // index inside waypoints array (since points[0] is startPt, points[1] is waypoints[0])
        }
      }
      return bestIdx;
    }

    function pointToSegmentDistance(p, v, w) {
      const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
      if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
      let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
    }

