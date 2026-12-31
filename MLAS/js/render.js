// ============================================================================
// js/render.js — Engine dựng hình SVG (khung trang, liên kết, thực thể, textbox, overlay)
// ============================================================================

    /*************************************************************************
     * SVG RENDERING ENGINE
     *************************************************************************/
    /* ===== MODULE: render ===== */
    // Mã hóa trực quan trạng thái xác minh: mỗi trạng thái một kiểu nét + màu riêng (dùng chung cho
    // đường liên kết, nhãn, viền thực thể và chú giải để các trạng thái không bị lẫn khi in/xuất ảnh).
    function statusOfObj(o) { return (o && (o.verificationStatus || (o.confirmed === false ? 'unverified' : 'confirmed'))) || 'confirmed'; }
    const VERIF_COLORS = { confirmed: '#16a34a', suspected: '#d97706', unverified: '#64748b', disproved: '#dc2626', rejected: '#dc2626', refuted: '#dc2626' };
    function verificationDash(status, w) {
      const x = Math.max(0.5, Number(w) || 2.5);
      switch (status) {
        case 'unverified': return `${Math.round(x * 3.2)},${Math.round(x * 2.4)}`;
        case 'suspected': return `${Math.max(2, Math.round(x * 1.2))},${Math.max(2, Math.round(x * 1.2))}`;
        case 'disproved': case 'rejected': case 'refuted': return `${Math.round(x * 4)},${Math.round(x * 1.2)},${Math.max(2, Math.round(x * 0.8))},${Math.round(x * 1.2)}`;
        default: return null; // confirmed: nét liền
      }
    }
    function renderAll() {
      applyThemeAndGrid();
      updateViewportTransform();
      renderDiagramFrame();
      renderLinks();
      renderEntities();
      renderTextboxes();
      renderOverlays();
      updateStatsAndBars();
      if (typeof syncToolbarFontControls === 'function') syncToolbarFontControls();
    }

    function renderDiagramFrame() {
      const host = document.getElementById('layer-frame');
      if (!host) return;
      host.innerHTML = '';
      const d = state.diagram || {};
      if (!d.frame) return;
      const ns = 'http://www.w3.org/2000/svg';
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x','0'); rect.setAttribute('y','0');
      rect.setAttribute('width', Math.max(400, Number(d.width)||1600));
      rect.setAttribute('height', Math.max(300, Number(d.height)||900));
      rect.setAttribute('fill', d.background || '#ffffff');
      rect.setAttribute('stroke', d.borderColor || '#94a3b8'); rect.setAttribute('stroke-width','2');
      rect.setAttribute('class','diagram-page-frame');
      host.appendChild(rect);
      const _showTitle = d.showTitle !== undefined ? !!d.showTitle : !!d.showLegend;
      const _showRight = d.legendRight !== undefined ? !!d.legendRight : !!d.showLegend;
      const _showLeft = d.legendLeft !== undefined ? !!d.legendLeft : !!d.showLegend;
      if (_showTitle || _showRight || _showLeft) {
        const title = document.createElementNS(ns,'text');
        title.setAttribute('x','28'); title.setAttribute('y','34'); title.setAttribute('font-size', String(d.titleFontSize || 20)); title.setAttribute('font-family', d.titleFont || 'Inter, Arial, sans-serif'); title.setAttribute('font-weight','700'); title.setAttribute('fill', state.theme==='dark'?'#0f172a':'#0f172a');
        title.textContent = state.title || 'Sơ đồ phân tích'; if (_showTitle) host.appendChild(title);
        const pageW = Math.max(400, Number(d.width)||1600);
        const pageH = Math.max(300, Number(d.height)||900);
        const legend = document.createElementNS(ns,'text');
        legend.setAttribute('x', String(pageW - 28)); legend.setAttribute('y', String(pageH - 20)); legend.setAttribute('text-anchor', 'end'); legend.setAttribute('font-size', String(d.legendFontSize || 11)); legend.setAttribute('font-family', d.legendFont || 'Inter, Arial, sans-serif'); legend.setAttribute('fill','#475569');
        const _tr = s => (window.translateAppText ? window.translateAppText(s) : s);
        const parts = [`${_tr('Người tạo:')} ${d.creator ? d.creator : _tr('Chưa khai báo')}`, `${_tr('Ngày tạo:')} ${d.createdAt || '—'}`, `${_tr('Cập nhật:')} ${d.modifiedAt || '—'}`];
        legend.textContent = parts.join('   •   '); if (_showRight) host.appendChild(legend);
        const statusItems = [];
        const linkStatuses = [...new Set((state.links||[]).map(l => l.verificationStatus || (l.confirmed === false ? 'unverified' : 'confirmed')))];
        const entityStatuses = [...new Set((state.entities||[]).map(e => e.verificationStatus || (e.confirmed === false ? 'unverified' : 'confirmed')))];
        const statusLabels = {confirmed:'Đã xác minh', suspected:'Nghi vấn', unverified:'Chưa xác minh', disproved:'Đã bác bỏ', rejected:'Đã bác bỏ', refuted:'Đã bác bỏ'};
        const statusColors = {confirmed:'#16a34a', suspected:'#d97706', unverified:'#64748b', disproved:'#dc2626', rejected:'#dc2626', refuted:'#dc2626'};
        linkStatuses.forEach(k=>statusItems.push({isEntity:false,label:_tr('Đường:')+' '+_tr(statusLabels[k]||k),color:statusColors[k]||'#64748b',dash:verificationDash(k, 2.5)}));
        entityStatuses.forEach(k=>statusItems.push({isEntity:true,label:_tr('Đối tượng:')+' '+_tr(statusLabels[k]||k),color:statusColors[k]||'#64748b',dash:verificationDash(k, 2)}));
        if (_showLeft && statusItems.length) {
          const fs = Math.max(8, Number(d.legendFontSize) || 11);
          const fontFam = d.legendFont || 'Inter, Arial, sans-serif';
          const gapAfterIcon = Math.max(8, Math.round(fs * 0.7));
          const itemGap = Math.max(24, Math.round(fs * 2.1));
          const rowStep = Math.max(20, Math.round(fs * 1.75));
          let metaW = 0;
          try { metaW = legend.getComputedTextLength ? legend.getComputedTextLength() : 0; } catch (_) { metaW = 0; }
          if (!metaW) metaW = legend.textContent.length * fs * 0.62;
          const maxRight = Math.max(260, pageW - 28 - (_showRight ? metaW + 28 : 0));
          let x = 28;
          let y0 = pageH - 20;
          statusItems.forEach(item => {
            const iconW = item.isEntity ? 18 : 24;
            const itemG = document.createElementNS(ns, 'g');
            const tx = document.createElementNS(ns, 'text');
            tx.setAttribute('x', String(iconW + gapAfterIcon));
            tx.setAttribute('y', '0');
            tx.setAttribute('font-size', String(fs));
            tx.setAttribute('font-family', fontFam);
            tx.setAttribute('fill', '#475569');
            tx.textContent = item.label;
            if (item.isEntity) {
              const c = document.createElementNS(ns, 'circle');
              c.setAttribute('cx', '9'); c.setAttribute('cy', '-4'); c.setAttribute('r', '7');
              c.setAttribute('fill', '#ffffff'); c.setAttribute('stroke', item.color); c.setAttribute('stroke-width', '2');
              if (item.dash) c.setAttribute('stroke-dasharray', item.dash);
              itemG.appendChild(c);
              const hd = document.createElementNS(ns, 'circle');
              hd.setAttribute('cx', '9'); hd.setAttribute('cy', '-6'); hd.setAttribute('r', '2.2'); hd.setAttribute('fill', item.color);
              itemG.appendChild(hd);
              const bd = document.createElementNS(ns, 'path');
              bd.setAttribute('d', 'M 5.5 -0.5 Q 9 -3.5 12.5 -0.5');
              bd.setAttribute('fill', 'none'); bd.setAttribute('stroke', item.color); bd.setAttribute('stroke-width', '1.6');
              itemG.appendChild(bd);
            } else {
              const sw = document.createElementNS(ns, 'line');
              sw.setAttribute('x1', '0'); sw.setAttribute('y1', '-4'); sw.setAttribute('x2', '22'); sw.setAttribute('y2', '-4');
              sw.setAttribute('stroke', item.color); sw.setAttribute('stroke-width', '3');
              if (item.dash) sw.setAttribute('stroke-dasharray', item.dash);
              itemG.appendChild(sw);
            }
            itemG.appendChild(tx);
            host.appendChild(itemG);
            let txtW = 0;
            try { txtW = tx.getComputedTextLength ? tx.getComputedTextLength() : 0; } catch (_) { txtW = 0; }
            if (!txtW) txtW = Math.ceil(item.label.length * fs * 0.68);
            const totalW = iconW + gapAfterIcon + txtW;
            if (x > 28 && x + totalW > maxRight) {
              x = 28;
              y0 -= rowStep;
            }
            itemG.setAttribute('transform', `translate(${Math.round(x)}, ${Math.round(y0)})`);
            x += totalW + itemGap;
          });
        }
      }
    }

    function applyThemeAndGrid() {
      document.body.classList.toggle('dark-theme', state.theme === 'dark');
      document.getElementById('theme-icon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
      const bgRect = document.getElementById('canvas-bg-rect');
      if (bgRect) {
        bgRect.setAttribute('fill', state.showGrid ? 'url(#dot-grid)' : 'transparent');
      }
    }

    function updateViewportTransform() {
      const vp = document.getElementById('viewport-group');
      vp.setAttribute('transform', `translate(${state.viewport.x}, ${state.viewport.y}) scale(${state.viewport.scale})`);
      document.getElementById('zoom-level-btn').textContent = `${Math.round(state.viewport.scale * 100)}%`;
    }

    function ensureArrowMarker(color, direction, strokeWidth = 2.5) {
      const defs = document.getElementById('svg-defs');
      const cleanHex = String(color || '#1e293b').replace('#', '');
      const w = Math.max(0.5, Math.min(100, Number(strokeWidth) || 2.5));
      const size = Math.round(Math.max(12, Math.min(180, 9 + w * 1.55)));
      const markerId = `arrow_${direction}_${cleanHex}_${size}`;
      if (document.getElementById(markerId)) return markerId;

      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
      marker.setAttribute('id', markerId);
      marker.setAttribute('viewBox', '0 0 12 12');
      marker.setAttribute('markerUnits', 'userSpaceOnUse');
      marker.setAttribute('refX', direction === 'end' ? '10.2' : '1.8');
      marker.setAttribute('refY', '6');
      marker.setAttribute('markerWidth', String(size));
      marker.setAttribute('markerHeight', String(size));
      marker.setAttribute('orient', 'auto');

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      if (direction === 'end') {
        path.setAttribute('d', 'M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 Z');
      } else {
        path.setAttribute('d', 'M 11 1.5 L 1 6 L 11 10.5 L 8.8 6 Z');
      }
      path.setAttribute('fill', color);
      marker.appendChild(path);
      defs.appendChild(marker);
      return markerId;
    }

    function renderLinks() {
      const container = document.getElementById('layer-links');
      container.innerHTML = '';

      // Tự né nhãn chồng lấn — CHỈ tạm thời khi vẽ (không ghi đè labelOffset, tránh nhãn bị
      // đẩy tích lũy xa dần khỏi đường liên kết sau nhiều lần kéo đối tượng). Khi đang kéo
      // đối tượng/marquee thì bỏ qua né nhãn để nhãn bám sát điểm giữa đường liên kết.
      const _labelPos = new Map();
      window.__anbLabelDelta = {};
      {
        const _skipResolve = !!(interaction.mode && String(interaction.mode).startsWith('drag'));
        const _boxes = [];
        if (!_skipResolve) (state.links || []).forEach((l) => {
          if (!isLayerVisible(l.layerId) || !l.label || !String(l.label).trim() || l.labelHidden || (state.diagram && state.diagram.showLinkLabels === false)) return;
          const _pts = getLinkFullPoints(l);
          if (_pts.length < 2) return;
          const _disp = (typeof linkRouteOf === 'function' && linkRouteOf(l) === 'elbow' && typeof getElbowPoints === 'function') ? getElbowPoints(_pts) : _pts;
          const _mid = getPolylineMidpointAndAngle(_disp);
          const _pillW = Math.max(78, String(l.label).length * 7.2 + 24), _pillH = 26;
          const _ang = (Number(l.labelAngle) || 0) * Math.PI / 180;
          const _rw = Math.abs(_pillW * Math.cos(_ang)) + Math.abs(_pillH * Math.sin(_ang));
          const _rh = Math.abs(_pillW * Math.sin(_ang)) + Math.abs(_pillH * Math.cos(_ang));
          const _bx = _mid.x + (l.labelOffset?.x || 0), _by = _mid.y + (l.labelOffset?.y || 0);
          _boxes.push({ id: l.id, x: _bx, y: _by, bx: _bx, by: _by, w: _rw + 8, h: _rh + 8 });
        });
        if (_boxes.length && typeof anbResolveLabelOverlaps === 'function') {
          const _obs = (state.entities || []).filter((e) => isLayerVisible(e.layerId)).map((e) => {
            let w = e.width || 74, h = e.height || 74;
            if (typeof anbRotatedSize === 'function') { const s = anbRotatedSize(e); w = s.w; h = s.h; }
            return { x: e.x || 0, y: e.y || 0, w: w + 10, h: h + 10 };
          });
          anbResolveLabelOverlaps(_boxes, _obs);
          // Giới hạn khoảng dời tối đa 70 đơn vị so với vị trí gốc trên đường liên kết
          _boxes.forEach((b) => {
            const dx = b.x - b.bx, dy = b.y - b.by;
            const dist = Math.hypot(dx, dy);
            if (dist > 70) { b.x = b.bx + dx * 70 / dist; b.y = b.by + dy * 70 / dist; }
            window.__anbLabelDelta[b.id] = { dx: Math.round(b.x - b.bx), dy: Math.round(b.y - b.by) };
            _labelPos.set(b.id, b);
          });
        }
      }

      state.links.forEach(link => {
        if (!isLayerVisible(link.layerId)) return;
        const pts = getLinkFullPoints(link);
        if (pts.length < 2) return;

        const isSelected = state.selection.type === 'link' && state.selection.ids.includes(link.id);
        const vStatus = statusOfObj(link);
        const verifColor = VERIF_COLORS[vStatus] || '#64748b';
        // Trạng thái xác minh quyết định màu/kiểu nét mặc định; màu người dùng chọn thủ công vẫn được tôn trọng
        // trừ khi nó chỉ là màu mặc định cũ của app (xám đậm cho confirmed, hổ phách cho chưa xác nhận).
        const _lc = link.color || '';
        const color = (!_lc || _lc === '#1e293b' || _lc === '#d97706')
          ? (vStatus === 'confirmed' ? '#1e293b' : verifColor)
          : _lc;
        const baseWidth = Math.max(0.5, Math.min(100, Number(link.width) || 2.5));
        const renderWidth = isSelected ? Math.min(102, baseWidth + 1.2) : baseWidth;
        const route = (typeof linkRouteOf === 'function') ? linkRouteOf(link) : (link.curved === false ? 'straight' : 'curve');
        const displayPts = (route === 'elbow' && typeof getElbowPoints === 'function') ? getElbowPoints(pts) : pts;
        const pathD = route === 'curve' ? buildSmoothPath(pts, true) : buildSmoothPath(displayPts, false);

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `link-group ${isSelected ? 'selected' : ''}`);
        g.dataset.linkId = link.id;

        // Invisible wide hit-target for effortless click, double-click (add waypoint), and right-click
        const hitPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        hitPath.setAttribute('d', pathD);
        hitPath.setAttribute('fill', 'none');
        hitPath.setAttribute('class', 'link-hit-area');
        hitPath.style.strokeWidth = `${Math.max(18, renderWidth + 12)}px`;
        hitPath.dataset.linkId = link.id;
        g.appendChild(hitPath);

        // Visible styled path
        const visPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        visPath.setAttribute('d', pathD);
        visPath.setAttribute('fill', 'none'); // CSS is not embedded in exported SVG; prevent default black fill
        visPath.setAttribute('class', 'link-visible-path');
        visPath.setAttribute('stroke', isSelected ? '#2563eb' : color);
        visPath.setAttribute('stroke-width', String(renderWidth));
        visPath.setAttribute('stroke-linecap', vStatus === 'confirmed' ? 'round' : 'butt');
        visPath.setAttribute('stroke-linejoin', 'round');

        const _dash = verificationDash(vStatus, renderWidth);
        if (_dash) visPath.setAttribute('stroke-dasharray', _dash);
        if (vStatus === 'disproved' || vStatus === 'rejected' || vStatus === 'refuted') visPath.setAttribute('opacity', '0.6');

        const arrowMode = link.arrowMode || 'right';
        if (arrowMode === 'right' || arrowMode === 'both') {
          const endId = ensureArrowMarker(isSelected ? '#2563eb' : color, 'end', renderWidth);
          visPath.setAttribute('marker-end', `url(#${endId})`);
        }
        if (arrowMode === 'left' || arrowMode === 'both') {
          const startId = ensureArrowMarker(isSelected ? '#2563eb' : color, 'start', renderWidth);
          visPath.setAttribute('marker-start', `url(#${startId})`);
        }
        g.appendChild(visPath);

        // Link Label Pill (Movable & Rotatable)
        const mid = getPolylineMidpointAndAngle(displayPts);
        const offX = link.labelOffset?.x || 0;
        const offY = link.labelOffset?.y || 0;
        let lx = mid.x + offX;
        let ly = mid.y + offY;
        const _resolved = _labelPos.get(link.id);
        if (_resolved) { lx = _resolved.x; ly = _resolved.y; }
        const angle = link.labelAngle || 0;

        if (link.label && link.label.trim() !== '' && !link.labelHidden && (!state.diagram || state.diagram.showLinkLabels !== false)) {
          const labelG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          labelG.setAttribute('class', 'link-label-group');
          labelG.setAttribute('transform', `translate(${lx}, ${ly}) rotate(${angle})`);
          labelG.dataset.linkLabelId = link.id;

          const textLen = link.label.length;
          const pillW = Math.max(78, textLen * 7.2 + 24);
          const pillH = 26;

          const pill = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          pill.setAttribute('class', 'label-pill');
          pill.setAttribute('x', -pillW / 2);
          pill.setAttribute('y', -pillH / 2);
          pill.setAttribute('width', pillW);
          pill.setAttribute('height', pillH);
          pill.setAttribute('rx', '8');
          pill.setAttribute('fill', state.theme === 'dark' ? '#1e293b' : '#ffffff');
          pill.setAttribute('stroke', isSelected ? '#2563eb' : (vStatus === 'confirmed' ? '#16a34a' : verifColor));
          pill.setAttribute('stroke-width', isSelected ? '1.8' : '1.4');
          const _pillDash = verificationDash(vStatus, 1.4);
          if (_pillDash) pill.setAttribute('stroke-dasharray', _pillDash);
          pill.setAttribute('filter', 'url(#card-shadow)');
          labelG.appendChild(pill);

          const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          txt.setAttribute('x', '0');
          txt.setAttribute('y', '4');
          txt.setAttribute('text-anchor', 'middle');
          txt.setAttribute('font-size', String(link.fontSize || 11));
          txt.setAttribute('font-family', link.fontFamily || 'Inter, Arial, sans-serif');
          txt.setAttribute('font-weight', '600');
          txt.setAttribute('fill', state.theme === 'dark' ? '#f1f5f9' : '#1e293b');
          txt.textContent = link.label;
          labelG.appendChild(txt);

          if (isSelected) {
            const rotLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            rotLine.setAttribute('x1', '0');
            rotLine.setAttribute('y1', String(-pillH / 2));
            rotLine.setAttribute('x2', '0');
            rotLine.setAttribute('y2', String(-pillH / 2 - 16));
            rotLine.setAttribute('stroke', '#10b981');
            rotLine.setAttribute('stroke-width', '1.5');
            labelG.appendChild(rotLine);

            const rotHandle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            rotHandle.setAttribute('cx', '0');
            rotHandle.setAttribute('cy', String(-pillH / 2 - 18));
            rotHandle.setAttribute('r', '5.5');
            rotHandle.setAttribute('class', 'rotate-handle');
            rotHandle.dataset.rotateId = link.id;
            rotHandle.dataset.targetType = 'link-label';
            labelG.appendChild(rotHandle);
          }

          g.appendChild(labelG);
        }

        // Waypoint Handles (Visible when Link is selected — NO transform on hover so zero jitter!)
        if (isSelected && Array.isArray(link.waypoints)) {
          link.waypoints.forEach((wp, idx) => {
            const handle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            handle.setAttribute('cx', wp.x);
            handle.setAttribute('cy', wp.y);
            handle.setAttribute('r', '6.5');
            handle.setAttribute('fill', '#2563eb');
            handle.setAttribute('stroke', '#ffffff');
            handle.setAttribute('stroke-width', '2');
            handle.setAttribute('class', 'waypoint-handle');
            handle.dataset.linkId = link.id;
            handle.dataset.waypointIndex = idx;
            g.appendChild(handle);
          });
        }

        container.appendChild(g);
      });
    }

    // Curved double-headed arrow (arc over the top, arrowheads pointing down at both ends)
    function arcArrowGeom(hw, hh, adj) {
      const A = (k, d) => (adj && Number.isFinite(Number(adj[k])) ? Number(adj[k]) : d);
      const a = hw * A('a', 0.75), cy = hh * 0.6, b = hh * A('b', 1.4);
      // Góc đầu/cuối của cung (độ): ts → te giảm dần (đi qua phía trên). Mặc định 180° → 0° = nửa elip như cũ.
      const tsr = A('ts', 180) * Math.PI / 180, ter = A('te', 0) * Math.PI / 180;
      const N = 64, pts = [], len = [0];
      for (let i = 0; i <= N; i++) {
        const t = tsr + (ter - tsr) * i / N;
        pts.push([a * Math.cos(t), cy - b * Math.sin(t)]);
        if (i > 0) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      const S = len[N];
      const nrm = pts.map((p, i) => {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(N, i + 1)];
        const tx = p1[0] - p0[0], ty = p1[1] - p0[1], l = Math.hypot(tx, ty) || 1;
        return [-ty / l, tx / l];
      });
      const L = Math.min(hh * 0.55, S * 0.22);
      const wS = Math.max(2, hh * A('wS', 0.13)), wH = Math.max(5, hh * A('wH', 0.36));
      let k = 0; while (k < N && len[k] < L) k++;
      let m = N; while (m > 0 && len[m] > S - L) m--;
      const off = (i, w, sign) => [pts[i][0] + nrm[i][0] * w * sign, pts[i][1] + nrm[i][1] * w * sign];
      return { a, cy, b, N, pts, nrm, S, L, wS, wH, k, m, off };
    }
    function computeArcArrowPoints(hw, hh, single, adj) {
      const { N, pts, wS, wH, k, m, off } = arcArrowGeom(hw, hh, adj);
      if (single) {
        // Semi arc arrow: plain tail on the left, one arrowhead on the right.
        const one = [off(0, wS, 1)];
        for (let i = 1; i <= m; i++) one.push(off(i, wS, 1));
        one.push(off(m, wH, 1), pts[N], off(m, wH, -1), off(m, wS, -1));
        for (let i = m - 1; i >= 0; i--) one.push(off(i, wS, -1));
        return one.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
      }
      const poly = [pts[0], off(k, wH, 1), off(k, wS, 1)];
      for (let i = k + 1; i <= m; i++) poly.push(off(i, wS, 1));
      poly.push(off(m, wH, 1), pts[N], off(m, wH, -1), off(m, wS, -1));
      for (let i = m - 1; i >= k; i--) poly.push(off(i, wS, -1));
      poly.push(off(k, wH, -1));
      return poly.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
    }

    // ----- Đo & xuống dòng chữ trong hình (hỗ trợ cả ngôn ngữ không có dấu cách: Lào, Thái, Khmer, Trung) -----
    let _shapeMeasureCtx = null;
    function measureShapeText(str, size, family, bold, italic) {
      try {
        if (!_shapeMeasureCtx) _shapeMeasureCtx = document.createElement('canvas').getContext('2d');
        _shapeMeasureCtx.font = `${italic ? 'italic ' : ''}${bold ? '700' : '400'} ${size}px ${family}`;
        return _shapeMeasureCtx.measureText(str).width;
      } catch (err) { return String(str).length * size * 0.58; }
    }
    function wrapShapeText(rawLines, maxW, size, family, bold, italic) {
      const out = [];
      const W = s => measureShapeText(s, size, family, bold, italic);
      const graphemes = t => { try { return t.match(/\P{M}\p{M}*/gu) || []; } catch (e) { return Array.from(t); } };
      rawLines.forEach(raw => {
        if (raw === '') { out.push(''); return; }
        let cur = '';
        const pushTok = tok => {
          const sep = cur && /\S/.test(tok) && !/^\s/.test(tok) ? ' ' : '';
          if (!cur) { cur = tok; return; }
          if (W(cur + sep + tok) <= maxW) { cur += sep + tok; } else { out.push(cur); cur = tok; }
        };
        raw.split(/\s+/).filter(Boolean).forEach(word => {
          if (W(word) <= maxW) { pushTok(word); return; }
          // từ dài hơn khung → cắt theo ký tự
          if (cur) { out.push(cur); cur = ''; }
          let piece = '';
          graphemes(word).forEach(ch => {
            if (piece && W(piece + ch) > maxW) { out.push(piece); piece = ch; } else piece += ch;
          });
          cur = piece;
        });
        out.push(cur);
      });
      return out.slice(0, 40);
    }

    function alignIconSvg(a) {
      const ys = [2, 5, 8, 11];
      const lens = a === 'center' ? [12, 8, 12, 8] : [12, 8, 12, 8];
      const x0 = i => a === 'left' ? 1 : (a === 'right' ? 13 - lens[i] : (14 - lens[i]) / 2);
      return `<svg width="14" height="13" viewBox="0 0 14 13" style="display:block">${ys.map((y, i) => `<line x1="${x0(i)}" y1="${y}" x2="${x0(i) + lens[i]}" y2="${y}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`).join('')}</svg>`;
    }

    const INNER_FILL_SHAPES = ['concentricCircles','nestedCircles','concentricTriangles','concentricSquares','concentricRects'];
    // Đường bao vùng "bên trong" (phần trong cùng / phần giao nhau) để tô màu riêng
    function getInnerRegionPath(entity) {
      const w = entity.width || 74, h = entity.height || 74, hw = w / 2, hh = h / 2;
      const shape = entity.shape;
      if (shape === 'concentricCircles') {
        const r = Math.min(hw, hh) * 0.55;
        return `M ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 Z`;
      }
      if (shape === 'nestedCircles') {
        const rx = w / 3, ry = hh, yi = ry * Math.sqrt(1 - 0.25);
        return `M 0 ${-yi} A ${rx} ${ry} 0 0 0 0 ${yi} A ${rx} ${ry} 0 0 0 0 ${-yi} Z`;
      }
      if (shape === 'concentricSquares' || shape === 'concentricRects') {
        const ox = shape === 'concentricSquares' ? Math.min(hw, hh) : hw;
        const oy = shape === 'concentricSquares' ? Math.min(hw, hh) : hh;
        const x = ox * 0.55, y = oy * 0.55;
        return `M ${-x} ${-y} H ${x} V ${y} H ${-x} Z`;
      }
      if (shape === 'concentricTriangles') {
        const gy = hh / 3, k = 0.5;
        const P = [[0, -hh], [hw, hh], [-hw, hh]].map(p => [p[0] * k, gy + (p[1] - gy) * k]);
        return `M ${P.map(p => p[0] + ' ' + p[1]).join(' L ')} Z`;
      }
      return null;
    }

    function createEntityShapeSVG(entity) {
      const w = entity.width || 74;
      const h = entity.height || 74;
      const hw = w / 2;
      const hh = h / 2;
      const shape = entity.shape || 'circle';
      let el;
      // Tham số điều chỉnh kiểu draw.io (tay nắm hình thoi vàng): entity.adj, chỉ dùng khi đúng hình đã điều chỉnh
      const adjOn = !!(entity.adj && entity.adjShape === shape);
      const A = (k, d) => (adjOn && Number.isFinite(Number(entity.adj[k])) ? Number(entity.adj[k]) : d);

      if (shape === 'square') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); el.setAttribute('x', -Math.min(hw,hh)); el.setAttribute('y', -Math.min(hw,hh)); el.setAttribute('width', Math.min(w,h)); el.setAttribute('height', Math.min(w,h)); el.setAttribute('rx', String(A('r', 2)));
      } else if (shape === 'rect') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        el.setAttribute('x', -hw);
        el.setAttribute('y', -hh);
        el.setAttribute('width', w);
        el.setAttribute('height', h);
        el.setAttribute('rx', String(A('r', 14)));
      } else if (shape === 'roundRect' || shape === 'process') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); el.setAttribute('x',-hw); el.setAttribute('y',-hh); el.setAttribute('width',w); el.setAttribute('height',h); el.setAttribute('rx',A('r', shape==='process'?2:18));
      } else if (shape === 'oval' || shape === 'terminator' || shape === 'circle') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); el.setAttribute('cx','0'); el.setAttribute('cy','0'); el.setAttribute('rx',shape==='circle'?Math.min(hw,hh):hw); el.setAttribute('ry',shape==='circle'?Math.min(hw,hh):hh);
      } else if (shape === 'parallelogram') {
        el = document.createElementNS('http://www.w3.org/2000/svg','polygon'); { const sk = A('skew', 14); el.setAttribute('points',`${-hw+sk},${-hh} ${hw},${-hh} ${hw-sk},${hh} ${-hw},${hh}`); }
      } else if (shape === 'trapezoid') {
        el = document.createElementNS('http://www.w3.org/2000/svg','polygon'); { const ins = A('inset', 12); el.setAttribute('points',`${-hw+ins},${-hh} ${hw-ins},${-hh} ${hw},${hh} ${-hw},${hh}`); }
      } else if (shape === 'rightArrow' || shape === 'leftArrow' || shape === 'doubleArrow') {
        el = document.createElementNS('http://www.w3.org/2000/svg','polygon');
        const sf = A('shaft', 0.42), hl = A('head', shape==='doubleArrow' ? 0.62 : 0.75);
        const bxR = hw - hl * hw, bxL = -hw + hl * hw;
        const pts = shape==='rightArrow'
          ? `${-hw},${-hh*sf} ${bxR},${-hh*sf} ${bxR},${-hh} ${hw},0 ${bxR},${hh} ${bxR},${hh*sf} ${-hw},${hh*sf}`
          : shape==='leftArrow'
            ? `${hw},${-hh*sf} ${bxL},${-hh*sf} ${bxL},${-hh} ${-hw},0 ${bxL},${hh} ${bxL},${hh*sf} ${hw},${hh*sf}`
            : `${-hw},0 ${-bxR},${-hh} ${-bxR},${-hh*sf} ${bxR},${-hh*sf} ${bxR},${-hh} ${hw},0 ${bxR},${hh} ${bxR},${hh*sf} ${-bxR},${hh*sf} ${-bxR},${hh}`;
        el.setAttribute('points',pts);
      } else if (shape === 'concentricCircles' || shape === 'nestedCircles') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path');
        const circ = (cx, r) => `M ${cx - r} 0 A ${r} ${r} 0 1 0 ${cx + r} 0 A ${r} ${r} 0 1 0 ${cx - r} 0 Z`;
        const ell = (cx, rx, ry) => `M ${cx - rx} 0 A ${rx} ${ry} 0 1 0 ${cx + rx} 0 A ${rx} ${ry} 0 1 0 ${cx - rx} 0 Z`;
        if (shape === 'concentricCircles') {
          const R = Math.min(hw, hh);
          el.setAttribute('d', circ(0, R) + ' ' + circ(0, R * 0.55));
        } else {
          // Giữ tỉ lệ giao nhau cố định: khoảng cách hai tâm = 1 bán kính ngang.
          // Tổng bề rộng = 2*(rx + rx/2) = 3*rx = w  =>  rx = w/3, tâm lệch = ±rx/2.
          // Luôn lấp đầy khung chọn, phần giao nhau không biến mất hay bị kéo xa khi co giãn.
          const rx = w / 3;
          const ry = hh;
          const off = rx / 2;
          el.setAttribute('d', ell(-off, rx, ry) + ' ' + ell(off, rx, ry));
        }
        el.setAttribute('fill-rule', 'evenodd'); // phần giao nhau / bên trong trong suốt
      } else if (shape === 'concentricSquares' || shape === 'concentricRects') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path');
        const ox = shape === 'concentricSquares' ? Math.min(hw, hh) : hw;
        const oy = shape === 'concentricSquares' ? Math.min(hw, hh) : hh;
        const k = 0.55;
        const rc = (x, y) => `M ${-x} ${-y} H ${x} V ${y} H ${-x} Z`;
        el.setAttribute('d', rc(ox, oy) + ' ' + rc(ox * k, oy * k));
        el.setAttribute('fill-rule', 'evenodd'); // phần bên trong trong suốt
      } else if (shape === 'concentricTriangles') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path');
        const gy = hh / 3; // centroid of the triangle (0,-hh)(hw,hh)(-hw,hh)
        const k = 0.5;
        const P = [[0, -hh], [hw, hh], [-hw, hh]];
        const tri = (arr) => `M ${arr.map(p => p[0] + ' ' + p[1]).join(' L ')} Z`;
        const inner = P.map(p => [p[0] * k, gy + (p[1] - gy) * k]);
        el.setAttribute('d', tri(P) + ' ' + tri(inner));
        el.setAttribute('fill-rule', 'evenodd'); // phần bên trong trong suốt
      } else if (shape === 'arcArrow' || shape === 'semiArcArrow') {
        el = document.createElementNS('http://www.w3.org/2000/svg','polygon');
        el.setAttribute('points', computeArcArrowPoints(hw, hh, shape === 'semiArcArrow', adjOn ? entity.adj : null));
      } else if (shape === 'manualInput') {
        el = document.createElementNS('http://www.w3.org/2000/svg','polygon'); el.setAttribute('points',`${-hw},${-hh*.45} ${hw},${-hh} ${hw},${hh} ${-hw},${hh}`);
      } else if (shape === 'document') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path'); el.setAttribute('d',`M ${-hw} ${-hh} H ${hw} V ${hh-12} Q ${hw*.55} ${hh+8} 0 ${hh-5} Q ${-hw*.55} ${hh-15} ${-hw} ${hh-5} Z`);
      } else if (shape === 'cylinder' || shape === 'database') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path'); el.setAttribute('d',`M ${-hw} ${-hh+8} C ${-hw} ${-hh-5} ${hw} ${-hh-5} ${hw} ${-hh+8} V ${hh-8} C ${hw} ${hh+5} ${-hw} ${hh+5} ${-hw} ${hh-8} Z M ${-hw} ${-hh+8} C ${-hw} ${-hh+22} ${hw} ${-hh+22} ${hw} ${-hh+8}`);
      } else if (shape === 'cloud') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path'); el.setAttribute('d',`M ${-hw*.65} ${hh*.35} C ${-hw*1.1} ${hh*.3} ${-hw} ${-hh*.2} ${-hw*.55} ${-hh*.25} C ${-hw*.45} ${-hh*.9} ${hw*.2} ${-hh} ${hw*.35} ${-hh*.45} C ${hw} ${-hh*.65} ${hw*1.05} ${hh*.05} ${hw*.65} ${hh*.25} C ${hw*.7} ${hh*.8} ${-hw*.1} ${hh*.8} ${-hw*.25} ${hh*.45} Z`);
      } else if (shape === 'callout' || shape === 'speech') {
        el = document.createElementNS('http://www.w3.org/2000/svg','path'); { const tx = A('tailX', -0.45) * hw, ty = A('tailY', 1) * hh; el.setAttribute('d',`M ${-hw} ${-hh} H ${hw} V ${hh*.55} H ${tx + hw*.3} L ${tx} ${ty} V ${hh*.55} H ${-hw} Z`); }
      } else if (shape === 'triangle') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        el.setAttribute('points', `${A('apex', 0) * hw},${-hh} ${hw},${hh} ${-hw},${hh}`);
      } else if (shape === 'diamond') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        el.setAttribute('points', `0,${-hh} ${hw},0 0,${hh} ${-hw},0`);
      } else if (shape === 'hexagon') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        const qx = hw * A('inset', 0.88);
        const qy = hh * 0.5;
        el.setAttribute('points', `0,${-hh} ${qx},${-qy} ${qx},${qy} 0,${hh} ${-qx},${qy} ${-qx},${-qy}`);
      } else if (shape === 'custom') {
        el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = (typeof customPathD === 'function') ? customPathD(entity.customPath, w, h, !!entity.customSmooth) : '';
        el.setAttribute('d', d || `M ${-hw} ${-hh} H ${hw} V ${hh} H ${-hw} Z`);
        el.setAttribute('stroke-linejoin', 'round');
      } else {
        // circle or oval
        el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        el.setAttribute('cx', '0');
        el.setAttribute('cy', '0');
        el.setAttribute('rx', hw);
        el.setAttribute('ry', hh);
      }

      const resolvedFill = (entity.fillColor === 'transparent' || entity.fillColor === 'none')
        ? 'none'
        : (entity.fillColor && String(entity.fillColor).trim() ? entity.fillColor : '#ffffff');
      el.setAttribute('fill', resolvedFill);
      const bw = (entity.borderWidth !== undefined && Number.isFinite(Number(entity.borderWidth)))
        ? Math.max(0, Math.min(50, Number(entity.borderWidth)))
        : 3.5;
      const strokeHidden = bw <= 0 || entity.strokeColor === 'transparent' || entity.strokeColor === 'none';
      el.setAttribute('stroke', strokeHidden ? 'none' : (entity.strokeColor || '#2563eb'));
      el.setAttribute('stroke-width', strokeHidden ? '0' : String(bw));
      if (!entity.confirmed && !strokeHidden) {
        const dLen = Math.max(7, Math.round(bw * 2.2));
        const gLen = Math.max(5, Math.round(bw * 1.5));
        el.setAttribute('stroke-dasharray', `${dLen},${gLen}`);
      }
      el.setAttribute('filter', 'url(#card-shadow)');
      return el;
    }

    function renderEntities() {
      const container = document.getElementById('layer-entities');
      container.innerHTML = '';

      state.entities.forEach(entity => {
        if (!isLayerVisible(entity.layerId)) return;

        const isSelected = state.selection.ids.includes(entity.id) &&
          (state.selection.type === 'entity' || state.selection.type === 'multi' || state.selection.type === 'mixed');
        const w = entity.width || 74;
        const h = entity.height || 74;
        const rot = entity.rotation || 0;

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `entity-group ${entity.locked || isLayerLocked(entity.layerId) ? 'locked' : ''}`);
        g.setAttribute('transform', `translate(${entity.x}, ${entity.y})`);
        g.dataset.entityId = entity.id;

        // Rotatable Shape + Icon Sub-group
        const shapeG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        if (rot !== 0) {
          shapeG.setAttribute('transform', `rotate(${rot})`);
        }
        // Nhóm lật (flip): chỉ lật hình khối + ảnh/SVG; chữ & emoji không bị soi gương
        const flipG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const fsx = entity.flipX ? -1 : 1, fsy = entity.flipY ? -1 : 1;
        if (fsx !== 1 || fsy !== 1) flipG.setAttribute('transform', `scale(${fsx}, ${fsy})`);
        shapeG.appendChild(flipG);
        // Màu nền riêng cho phần bên trong / phần giao nhau (mặc định: trong suốt)
        if (INNER_FILL_SHAPES.includes(entity.shape) && entity.innerFillColor && entity.innerFillColor !== 'transparent' && entity.innerFillColor !== 'none') {
          const innerD = getInnerRegionPath(entity);
          if (innerD) {
            const innerEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            innerEl.setAttribute('d', innerD);
            innerEl.setAttribute('fill', entity.innerFillColor);
            innerEl.setAttribute('stroke', 'none');
            flipG.appendChild(innerEl);
          }
        }
        // Vùng bắt chuột trong suốt để vẫn chọn/kéo được khi phần giữa hình rỗng (evenodd)
        if (['concentricCircles','nestedCircles','concentricTriangles','concentricSquares','concentricRects'].includes(entity.shape)) {
          const hitEl = document.createElementNS('http://www.w3.org/2000/svg', entity.shape === 'concentricCircles' ? 'ellipse' : 'rect');
          if (entity.shape === 'concentricCircles') {
            hitEl.setAttribute('cx','0'); hitEl.setAttribute('cy','0');
            hitEl.setAttribute('rx', Math.min(w,h)/2); hitEl.setAttribute('ry', Math.min(w,h)/2);
          } else {
            const hx = entity.shape === 'concentricSquares' ? Math.min(w,h) : w;
            const hy = entity.shape === 'concentricSquares' ? Math.min(w,h) : h;
            hitEl.setAttribute('x', -hx/2); hitEl.setAttribute('y', -hy/2);
            hitEl.setAttribute('width', hx); hitEl.setAttribute('height', hy);
          }
          hitEl.setAttribute('fill', 'transparent'); hitEl.setAttribute('stroke', 'none');
          flipG.appendChild(hitEl);
        }
        flipG.appendChild(createEntityShapeSVG(entity));

        // Image, Offline Vector SVG (Flags/Logos), or Emoji inside entity
        const isDiagramBlock = Boolean(entity.diagramShape || entity.type === 'diagram_shape');
        const _isCustomShape = entity.shape === 'custom';
        if ((!isDiagramBlock || _isCustomShape) && entity.imageUrl && entity.imageUrl.trim() !== '') {
          const clipId = `clip_${entity.id}`;
          let clipPath = document.getElementById(clipId);
          if (!clipPath) {
            clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
            clipPath.setAttribute('id', clipId);
            document.getElementById('svg-defs').appendChild(clipPath);
          }
          clipPath.innerHTML = '';
          if (_isCustomShape && typeof customPathD === 'function' && customPathD(entity.customPath, w, h)) {
            const clipP = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            clipP.setAttribute('d', customPathD(entity.customPath, w, h, !!entity.customSmooth));
            clipPath.appendChild(clipP);
          } else {
          const clipEllipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
          clipEllipse.setAttribute('cx', '0');
          clipEllipse.setAttribute('cy', '0');
          clipEllipse.setAttribute('rx', Math.max(10, w / 2 - 4));
          clipEllipse.setAttribute('ry', Math.max(10, h / 2 - 4));
          clipPath.appendChild(clipEllipse);
          }

          const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
          if (/^https?:\/\//i.test(entity.imageUrl)) img.setAttribute('crossorigin','anonymous');
          img.setAttribute('href', entity.imageUrl);
          img.addEventListener('error', () => { img.remove(); const fallback=document.createElementNS('http://www.w3.org/2000/svg','text'); fallback.setAttribute('x','0');fallback.setAttribute('y','6');fallback.setAttribute('text-anchor','middle');fallback.setAttribute('font-size',String(Math.round(Math.min(w,h)*.38)));fallback.textContent=entity.icon||'🖼️';shapeG.appendChild(fallback); });
          img.setAttribute('x', -(w / 2 - 4));
          img.setAttribute('y', -(h / 2 - 4));
          img.setAttribute('width', Math.max(20, w - 8));
          img.setAttribute('height', Math.max(20, h - 8));
          img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
          img.setAttribute('clip-path', `url(#${clipId})`);
          flipG.appendChild(img);
        } else if (!isDiagramBlock && entity.customSvg && typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY[entity.customSvg]) {
          const regItem = SVG_REGISTRY[entity.customSvg];
          const innerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          const isFlag = entity.customSvg.startsWith('flag_');
          const boxW = isFlag ? Math.round(Math.min(w, h) * 0.66) : Math.round(Math.min(w, h) * 0.56);
          const boxH = isFlag ? Math.round(boxW * (2 / 3)) : boxW;
          innerSvg.setAttribute('x', String(-boxW / 2));
          innerSvg.setAttribute('y', String(-boxH / 2));
          innerSvg.setAttribute('width', String(boxW));
          innerSvg.setAttribute('height', String(boxH));
          innerSvg.setAttribute('viewBox', regItem.viewBox || '0 0 60 40');
          innerSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          if (regItem.isStroke) {
            const validStroke = (entity.strokeColor && entity.strokeColor !== 'transparent' && entity.strokeColor !== 'none') ? entity.strokeColor : '';
            const iconColor = validStroke || entity.textColor || '#1e293b';
            innerSvg.setAttribute('color', iconColor);
            innerSvg.style.color = iconColor;
            innerSvg.innerHTML = regItem.body.replace(/currentColor/g, iconColor);
          } else {
            innerSvg.innerHTML = regItem.body;
          }
          flipG.appendChild(innerSvg);
        } else if ((!isDiagramBlock || (_isCustomShape && !(entity.shapeText || '').trim())) && entity.icon && String(entity.icon).trim() !== '') {
          const iconTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          iconTxt.setAttribute('x', '0');
          iconTxt.setAttribute('y', Math.round(Math.min(w, h) * 0.16));
          iconTxt.setAttribute('text-anchor', 'middle');
          iconTxt.setAttribute('font-size', Math.round(Math.min(w, h) * 0.44));
          iconTxt.textContent = entity.icon;
          shapeG.appendChild(iconTxt);
        }
        const effectiveShapeText = (entity.shapeText && entity.shapeText.trim())
          ? entity.shapeText.trim()
          : (isDiagramBlock && entity.name && entity.name.trim() ? entity.name.trim() : '');
        if (effectiveShapeText) {
          const shapeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          const rawLines = String(effectiveShapeText).split('\n');
          const minDim = Math.min(w, h);
          const stFamily = entity.shapeFontFamily || entity.fontFamily || 'Inter, Arial, sans-serif';
          const stBold = entity.shapeBold !== false; // mặc định đậm như bản cũ
          const stItalic = Boolean(entity.shapeItalic);
          const stUnder = Boolean(entity.shapeUnderline);
          const stWrap = Boolean(entity.shapeWrap);
          const stAlign = (entity.shapeAlign === 'left' || entity.shapeAlign === 'right') ? entity.shapeAlign : 'center';
          const narrowShape = ['circle','oval','terminator','concentricCircles','nestedCircles','diamond','hexagon','triangle','concentricTriangles','cloud'].includes(entity.shape);
          const areaW = w * (narrowShape ? 0.66 : 0.84);
          const layout = sz => stWrap ? wrapShapeText(rawLines, areaW, sz, stFamily, stBold, stItalic) : rawLines.slice(0, 6);
          // Cỡ chữ: tự khớp theo kích thước hình, hoặc cỡ người dùng đặt (co giãn theo tỉ lệ khi đổi kích thước hình)
          let stFont;
          if (Number(entity.shapeFontSize) > 0) {
            const ref = Number(entity.shapeFontRef) > 0 ? Number(entity.shapeFontRef) : minDim;
            stFont = Number(entity.shapeFontSize) * (minDim / ref);
          } else if (stWrap) {
            stFont = Math.max(8, minDim * 0.2);
            while (stFont > 8 && layout(stFont).length * stFont * 1.25 > h * 0.7) stFont -= 0.5;
          } else {
            const maxChars = Math.max(1, ...rawLines.slice(0, 6).map(l => l.length));
            const fitW = (w * 0.78) / (maxChars * 0.58);
            const fitH = (h * 0.7) / (Math.min(6, rawLines.length) * 1.25);
            stFont = Math.max(8, Math.min(fitW, fitH, minDim * 0.2));
          }
          stFont = Math.max(4, Math.round(stFont * 10) / 10);
          const lines = layout(stFont);
          const lineHeight = stFont * 1.25;
          const anchorX = stAlign === 'left' ? -areaW / 2 : (stAlign === 'right' ? areaW / 2 : 0);
          // Kiểu riêng cho các dòng tiêu đề (dòng đầu): shapeHeadLines, shapeHeadColor, shapeHeadScale, shapeHeadGap, shapeHeadAlign, shapeHeadBold
          const headN = Math.max(0, Math.min(lines.length - 1, Number(entity.shapeHeadLines) || 0));
          const headGap = headN ? (Number(entity.shapeHeadGap) || 0) : 0;
          const headScale = Number(entity.shapeHeadScale) > 0 ? Number(entity.shapeHeadScale) : 1.2;
          const headAlign = (entity.shapeHeadAlign === 'left' || entity.shapeHeadAlign === 'right') ? entity.shapeHeadAlign : (entity.shapeHeadAlign === 'center' ? 'center' : stAlign);
          const headX = headAlign === 'left' ? -areaW / 2 : (headAlign === 'right' ? areaW / 2 : 0);
          shapeLabel.setAttribute('x', String(anchorX));
          shapeLabel.setAttribute('y', -((lines.length - 1) * lineHeight + headGap) / 2 + lineHeight * 0.34);
          shapeLabel.setAttribute('text-anchor', stAlign === 'left' ? 'start' : (stAlign === 'right' ? 'end' : 'middle'));
          shapeLabel.setAttribute('font-size', stFont);
          shapeLabel.setAttribute('font-family', stFamily);
          shapeLabel.setAttribute('font-weight', stBold ? '700' : '400');
          if (stItalic) shapeLabel.setAttribute('font-style', 'italic');
          if (stUnder) shapeLabel.setAttribute('text-decoration', 'underline');
          shapeLabel.setAttribute('fill', entity.shapeTextColor || entity.textColor || '#0f172a');
          lines.forEach((line, i) => {
            const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
            const isHead = i < headN;
            tspan.setAttribute('x', String(isHead ? headX : anchorX));
            if (i) tspan.setAttribute('dy', String(lineHeight + (i === headN ? headGap : 0)));
            if (headN && (isHead || i === headN)) tspan.setAttribute('text-anchor', (isHead ? headAlign : stAlign) === 'left' ? 'start' : ((isHead ? headAlign : stAlign) === 'right' ? 'end' : 'middle'));
            if (isHead) {
              tspan.setAttribute('font-size', String(Math.round(stFont * headScale * 10) / 10));
              tspan.setAttribute('font-weight', entity.shapeHeadBold === false ? '400' : '700');
              if (entity.shapeHeadColor) tspan.setAttribute('fill', entity.shapeHeadColor);
            } else if (headN && entity.shapeHeadBold !== false) {
              tspan.setAttribute('font-weight', stBold ? '700' : '400');
              tspan.setAttribute('font-size', String(stFont));
            }
            tspan.textContent = line === '' ? '\u00a0' : line;
            shapeLabel.appendChild(tspan);
          });
          shapeG.appendChild(shapeLabel);
        }
        g.appendChild(shapeG);

        // Lock Badge if locked
        if (entity.locked || isLayerLocked(entity.layerId)) {
          const lockBadge = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          lockBadge.setAttribute('x', w / 2 - 4);
          lockBadge.setAttribute('y', -h / 2 + 8);
          lockBadge.setAttribute('font-size', '13');
          lockBadge.textContent = '🔒';
          g.appendChild(lockBadge);
        }

        // Analytical entities keep their ANB caption; pure diagram blocks use text inside the shape.
        if (!(entity.diagramShape || entity.type === 'diagram_shape') && !entity.labelHidden) {
        const nameLines = (entity.name || 'Thực thể').split('\n');
        const maxLineLen = Math.max(...nameLines.map(l => l.length));
        const boxW = Math.max(116, maxLineLen * 7.6 + 24);
        const boxH = nameLines.length * 17 + 10;
        const boxTop = h / 2 + 8;

        const nameRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        nameRect.setAttribute('x', -boxW / 2);
        nameRect.setAttribute('y', boxTop);
        nameRect.setAttribute('width', boxW);
        nameRect.setAttribute('height', boxH);
        nameRect.setAttribute('rx', '8');
        nameRect.setAttribute('fill', state.theme === 'dark' ? '#1e293b' : '#ffffff');
        nameRect.setAttribute('stroke', isSelected ? '#2563eb' : (entity.labelBorderColor || '#cbd5e1'));
        nameRect.setAttribute('stroke-width', isSelected ? '2' : '1.2');
        { const _ed = verificationDash(statusOfObj(entity), 2); if (_ed) nameRect.setAttribute('stroke-dasharray', _ed); }
        nameRect.setAttribute('filter', 'url(#card-shadow)');
        g.appendChild(nameRect);

        nameLines.forEach((line, idx) => {
          const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          t.setAttribute('x', '0');
          t.setAttribute('y', boxTop + 17 + idx * 17);
          t.setAttribute('text-anchor', 'middle');
          t.setAttribute('font-size', String(entity.fontSize || 12.5));
          t.setAttribute('font-family', entity.fontFamily || 'Inter, Arial, sans-serif');
          t.setAttribute('font-weight', '700');
          t.setAttribute('fill', state.theme === 'dark' ? '#f8fafc' : (entity.textColor || '#0f172a'));
          t.textContent = line;
          g.appendChild(t);
        });

        // Nationality flag: place it inline to the left of the first subtitle line.
        const natCode = String(entity.nationality || '').trim().toLowerCase();
        const natKey = /^[a-z]{2}$/.test(natCode) ? `flag_${natCode}` : '';
        const natFlagItem = natKey && typeof SVG_REGISTRY !== 'undefined' ? SVG_REGISTRY[natKey] : null;
        const firstSubtitleLine = String(entity.subtitle || '').split('\n')[0].trim();
        const subtitleApproxWidth = Math.min(220, firstSubtitleLine.length * 6.2);
        const flagX = -(subtitleApproxWidth / 2) - 22;
        if (natFlagItem) {
          const flagSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          flagSvg.setAttribute('x', String(firstSubtitleLine ? flagX : -9));
          flagSvg.setAttribute('y', String(boxTop + boxH + (firstSubtitleLine ? 5 : 5)));
          flagSvg.setAttribute('width', '18'); flagSvg.setAttribute('height', '12');
          flagSvg.setAttribute('viewBox', natFlagItem.viewBox || '0 0 60 40');
          flagSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          flagSvg.innerHTML = natFlagItem.body;
          g.appendChild(flagSvg);
        } else if (natCode) {
          const codeLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          codeLabel.setAttribute('x', String(firstSubtitleLine ? flagX + 9 : 0));
          codeLabel.setAttribute('y', boxTop + boxH + 14);
          codeLabel.setAttribute('text-anchor', 'middle'); codeLabel.setAttribute('font-size', '9');
          codeLabel.setAttribute('fill', state.theme === 'dark' ? '#cbd5e1' : '#475569');
          codeLabel.textContent = natCode.toUpperCase();
          g.appendChild(codeLabel);
        }
        // Subtitle lines (CCCD, Vai trò, Nhà mạng, Hiệu xe, MST...)
        if (entity.subtitle && entity.subtitle.trim() !== '') {
          const subLines = entity.subtitle.split('\n');
          subLines.forEach((sLine, sIdx) => {
            const st = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            st.setAttribute('x', '0');
            st.setAttribute('y', boxTop + boxH + 15 + sIdx * 15);
            st.setAttribute('text-anchor', 'middle');
            st.setAttribute('font-size', String(entity.subtitleFontSize || entity.fontSize || 11));
            st.setAttribute('font-family', entity.fontFamily || 'Inter, Arial, sans-serif');
            st.setAttribute('font-weight', '500');
            st.setAttribute('fill', state.theme === 'dark' ? '#94a3b8' : '#475569');
            st.textContent = sLine;
            g.appendChild(st);
          });
        }

        }

        // Selection Bounding Box + Resize & Rotate Handles — nằm trong nhóm đã xoay để bám đúng hình
        if (isSelected) {
          const selG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          if (rot !== 0) selG.setAttribute('transform', `rotate(${rot})`);
          g.appendChild(selG);
          const selRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          selRect.setAttribute('x', -w / 2 - 6);
          selRect.setAttribute('y', -h / 2 - 6);
          selRect.setAttribute('width', w + 12);
          selRect.setAttribute('height', h + 12);
          selRect.setAttribute('rx', '10');
          selRect.setAttribute('fill', 'none');
          selRect.setAttribute('stroke', '#2563eb');
          selRect.setAttribute('stroke-width', '1.5');
          selRect.setAttribute('stroke-dasharray', '4,3');
          selG.appendChild(selRect);

          // Hình tự do đang chọn: tay nắm đỉnh (kéo để sửa, Alt+click/chuột phải để xóa) và điểm giữa cạnh (nhấp để chèn đỉnh)
          if (entity.shape === 'custom' && Array.isArray(entity.customPath) && entity.customPath.length >= 3 && !entity.locked && !isLayerLocked(entity.layerId)) {
            const _u = Math.max(0.7, Math.min(2.5, 1 / (state.viewport.scale || 1)));
            const _pos = (p) => ({
              x: -w / 2 + (entity.flipX ? 1 - Number(p.x) : Number(p.x)) * w,
              y: -h / 2 + (entity.flipY ? 1 - Number(p.y) : Number(p.y)) * h
            });
            entity.customPath.forEach((p, vi) => {
              const q = _pos(p);
              const nxt = entity.customPath[(vi + 1) % entity.customPath.length];
              const qn = _pos(nxt);
              const seg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              seg.setAttribute('cx', (q.x + qn.x) / 2); seg.setAttribute('cy', (q.y + qn.y) / 2);
              seg.setAttribute('r', 4 * _u); seg.setAttribute('fill', '#93c5fd');
              seg.setAttribute('stroke', '#ffffff'); seg.setAttribute('stroke-width', 1.2 * _u);
              seg.setAttribute('opacity', '0.85'); seg.style.cursor = 'copy';
              seg.dataset.segmentIndex = vi; seg.dataset.entityId = entity.id;
              seg.setAttribute('class', 'custom-segment-handle');
              const st = document.createElementNS('http://www.w3.org/2000/svg', 'title');
              st.textContent = 'Nhấp để chèn đỉnh giữa cạnh này';
              seg.appendChild(st);
              selG.appendChild(seg);
            });
            entity.customPath.forEach((p, vi) => {
              const q = _pos(p);
              const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              c.setAttribute('cx', q.x); c.setAttribute('cy', q.y);
              c.setAttribute('r', 6 * _u); c.setAttribute('fill', '#ffffff');
              c.setAttribute('stroke', '#2563eb'); c.setAttribute('stroke-width', 2 * _u);
              c.style.cursor = 'move';
              c.dataset.vertexIndex = vi; c.dataset.entityId = entity.id;
              c.setAttribute('class', 'custom-vertex-handle');
              const t = document.createElementNS('http://www.w3.org/2000/svg', 'title');
              t.textContent = 'Kéo để sửa đỉnh · Alt+click hoặc chuột phải để xóa đỉnh';
              c.appendChild(t);
              selG.appendChild(c);
            });
          }

          if (!entity.locked && !isLayerLocked(entity.layerId)) {
            // Corner Resize Handle
            const rHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rHandle.setAttribute('x', w / 2 + 1);
            rHandle.setAttribute('y', h / 2 + 1);
            rHandle.setAttribute('width', '10');
            rHandle.setAttribute('height', '10');
            rHandle.setAttribute('rx', '2');
            rHandle.setAttribute('class', 'resize-handle');
            rHandle.dataset.resizeId = entity.id;
            rHandle.dataset.targetType = 'entity';
            selG.appendChild(rHandle);

            // Top Rotate Handle
            const rotLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            rotLine.setAttribute('x1', '0');
            rotLine.setAttribute('y1', -h / 2 - 6);
            rotLine.setAttribute('x2', '0');
            rotLine.setAttribute('y2', -h / 2 - 22);
            rotLine.setAttribute('stroke', '#10b981');
            rotLine.setAttribute('stroke-width', '1.5');
            selG.appendChild(rotLine);

            const rotHandle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            rotHandle.setAttribute('cx', '0');
            rotHandle.setAttribute('cy', -h / 2 - 24);
            rotHandle.setAttribute('r', '5.5');
            rotHandle.setAttribute('class', 'rotate-handle');
            rotHandle.dataset.rotateId = entity.id;
            rotHandle.dataset.targetType = 'entity';
            selG.appendChild(rotHandle);
          }
        }

        container.appendChild(g);
      });
    }

    function renderTextboxes() {
      const container = document.getElementById('layer-textboxes');
      container.innerHTML = '';

      state.textboxes.forEach(tb => {
        if (!isLayerVisible(tb.layerId)) return;

        // If attached to a link, follow that link's midpoint + local offset!
        let renderX = tb.x;
        let renderY = tb.y;
        if (tb.attachedLinkId) {
          const link = state.links.find(l => l.id === tb.attachedLinkId);
          if (link) {
            const pts = getLinkFullPoints(link);
            const mid = getPolylineMidpointAndAngle(pts);
            renderX = mid.x + (tb.attachOffset?.x || 0);
            renderY = mid.y + (tb.attachOffset?.y || -34);
          }
        }

        const isSelected = (state.selection.type === 'textbox' || state.selection.type === 'mixed') && state.selection.ids.includes(tb.id);
        const fontSize = Math.max(7, Math.min(96, Number(tb.fontSize) || 14));
        const fontFamily = tb.fontFamily || 'Inter, Arial, sans-serif';
        const isBold = Boolean(tb.bold || tb.fontWeight === 'bold' || Number(tb.fontWeight) >= 600);
        const isItalic = Boolean(tb.italic || tb.fontStyle === 'italic');
        const isUnderline = Boolean(tb.underline || tb.textDecoration === 'underline');
        const align = tb.textAlign || tb.align || 'left';
        const isWrap = tb.wrapText !== false && tb.wrap !== false;
        const lineHeightRatio = Number.isFinite(Number(tb.lineHeight))
          ? Math.max(1, Math.min(3, Number(tb.lineHeight)))
          : 1.35;
        const lineStep = fontSize * lineHeightRatio;
        const padX = 12;
        const padY = 10;

        const rawLines = String(tb.text || 'Nhãn ghi chú').split(/\r?\n/);
        const maxRawW = Math.max(
          24,
          ...rawLines.map(l => measureShapeText(l || ' ', fontSize, fontFamily, isBold, isItalic))
        );

        let lines = [];
        let w;
        let lineIndents = [];
        if (isWrap) {
          w = (Number(tb.width) >= 40) ? Number(tb.width) : Math.max(150, Math.ceil(maxRawW + padX * 2));
          const availW = Math.max(20, w - padX * 2);
          // Thụt dòng treo cho danh sách: dòng đầu mang tiền tố •/1., các dòng wrap tiếp theo thụt đúng bề rộng tiền tố.
          rawLines.forEach(raw => {
            const lm = String(raw).match(/^(\s*(?:•|·|-|\d+[.)])\s+)(.*)$/);
            if (lm) {
              const prefW = measureShapeText(lm[1], fontSize, fontFamily, isBold, isItalic);
              const wrapped = wrapShapeText([lm[2] || ' '], Math.max(16, availW - prefW), fontSize, fontFamily, isBold, isItalic);
              wrapped.forEach((seg, si) => { lines.push(si === 0 ? lm[1] + seg : seg); lineIndents.push(si === 0 ? 0 : prefW); });
            } else {
              wrapShapeText([raw], availW, fontSize, fontFamily, isBold, isItalic).forEach(seg => { lines.push(seg); lineIndents.push(0); });
            }
          });
        } else {
          lines = rawLines;
          lineIndents = rawLines.map(() => 0);
          w = Math.max(Number(tb.width) || 150, Math.ceil(maxRawW + padX * 2));
        }
        const h = Math.max(Number(tb.height) || 36, Math.ceil(lines.length * lineStep + padY * 2));
        const rot = tb.rotation || 0;

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `textbox-group ${tb.locked ? 'locked' : ''}`);
        g.setAttribute('transform', `translate(${renderX}, ${renderY}) rotate(${rot})`);
        g.dataset.textboxId = tb.id;

        const tbBw = (tb.borderWidth !== undefined && Number.isFinite(Number(tb.borderWidth)))
          ? Math.max(0, Math.min(50, Number(tb.borderWidth)))
          : 1.4;
        const isBgTransparent = tb.bgColor === 'transparent' || tb.bgColor === 'none';
        const tbStrokeHidden = tbBw <= 0 || tb.borderColor === 'transparent' || tb.borderColor === 'none';

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', -w / 2);
        rect.setAttribute('y', -h / 2);
        rect.setAttribute('width', w);
        rect.setAttribute('height', h);
        rect.setAttribute('rx', '10');
        rect.setAttribute('fill', isBgTransparent ? 'none' : (tb.bgColor || (state.theme === 'dark' ? '#1e293b' : '#ffffff')));
        rect.setAttribute('stroke', tbStrokeHidden ? 'none' : (isSelected ? '#2563eb' : (tb.borderColor || '#94a3b8')));
        rect.setAttribute('stroke-width', tbStrokeHidden ? '0' : String(tbBw));
        if (!tb.confirmed && !tbStrokeHidden) {
          rect.setAttribute('stroke-dasharray', `${Math.max(6, Math.round(tbBw * 2.2))},${Math.max(4, Math.round(tbBw * 1.5))}`);
        }
        if (!isBgTransparent) {
          rect.setAttribute('filter', 'url(#card-shadow)');
        }
        g.appendChild(rect);

        if (isSelected) {
          const pad = Math.max(4, tbBw / 2 + 3);
          const selRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          selRect.setAttribute('x', String(-w / 2 - pad));
          selRect.setAttribute('y', String(-h / 2 - pad));
          selRect.setAttribute('width', String(w + pad * 2));
          selRect.setAttribute('height', String(h + pad * 2));
          selRect.setAttribute('rx', '12');
          selRect.setAttribute('fill', 'none');
          selRect.setAttribute('stroke', '#2563eb');
          selRect.setAttribute('stroke-width', '1.5');
          selRect.setAttribute('stroke-dasharray', '4,3');
          g.appendChild(selRect);
        }

        const anchor = align === 'center' ? 'middle' : (align === 'right' ? 'end' : 'start');
        const anchorX = align === 'center' ? 0 : (align === 'right' ? (w / 2 - padX) : (-w / 2 + padX));
        const textFill = tb.textColor || (state.theme === 'dark' ? '#f1f5f9' : '#0f172a');
        const vAlign = ['top', 'middle', 'bottom'].includes(tb.verticalAlign) ? tb.verticalAlign : 'top';
        const contentH = lines.length * lineStep;
        const freeH = Math.max(0, h - padY * 2 - contentH);
        const vOff = vAlign === 'middle' ? freeH / 2 : (vAlign === 'bottom' ? freeH : 0);
        const startY = -h / 2 + padY + fontSize * 0.85 + vOff;

        lines.forEach((line, i) => {
          const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          const indentPx = (align === 'left' || align === 'justify') ? (lineIndents[i] || 0) : 0;
          txt.setAttribute('x', String(anchorX + indentPx));
          txt.setAttribute('y', String(startY + i * lineStep));
          txt.setAttribute('text-anchor', anchor);
          txt.setAttribute('font-size', String(fontSize));
          txt.setAttribute('font-family', fontFamily);
          txt.setAttribute('font-weight', isBold ? '700' : '400');
          txt.setAttribute('font-style', isItalic ? 'italic' : 'normal');
          txt.setAttribute('text-decoration', isUnderline ? 'underline' : 'none');
          txt.setAttribute('fill', textFill);
          // Dàn đều hai biên: kéo giãn các dòng (trừ dòng cuối) phủ kín bề rộng nội dung khi wrap bật.
          if (align === 'justify' && isWrap && i < lines.length - 1 && /\s/.test(line.trim()) && line.trim().length > 1) {
            txt.setAttribute('textLength', String(Math.max(20, w - padX * 2 - indentPx)));
            txt.setAttribute('lengthAdjust', 'spacing');
          }
          txt.textContent = line === '' ? '\u00a0' : line;
          g.appendChild(txt);
        });

        if (tb.attachedLinkId) {
          const pin = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          pin.setAttribute('x', w / 2 - 14);
          pin.setAttribute('y', -h / 2 + 13);
          pin.setAttribute('font-size', '10');
          pin.textContent = '📎';
          g.appendChild(pin);
        }

        if (isSelected && !tb.locked) {
          const rHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rHandle.setAttribute('x', w / 2 - 4);
          rHandle.setAttribute('y', h / 2 - 4);
          rHandle.setAttribute('width', '10');
          rHandle.setAttribute('height', '10');
          rHandle.setAttribute('rx', '2');
          rHandle.setAttribute('class', 'resize-handle');
          rHandle.dataset.resizeId = tb.id;
          rHandle.dataset.targetType = 'textbox';
          g.appendChild(rHandle);

          const rotLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          rotLine.setAttribute('x1', '0');
          rotLine.setAttribute('y1', String(-h / 2 - 4));
          rotLine.setAttribute('x2', '0');
          rotLine.setAttribute('y2', String(-h / 2 - 20));
          rotLine.setAttribute('stroke', '#10b981');
          rotLine.setAttribute('stroke-width', '1.5');
          g.appendChild(rotLine);

          const rotHandle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          rotHandle.setAttribute('cx', '0');
          rotHandle.setAttribute('cy', -h / 2 - 22);
          rotHandle.setAttribute('r', '5.5');
          rotHandle.setAttribute('class', 'rotate-handle');
          rotHandle.dataset.rotateId = tb.id;
          rotHandle.dataset.targetType = 'textbox';
          g.appendChild(rotHandle);
        }

        container.appendChild(g);
      });
    }

    function renderOverlays() {
      const container = document.getElementById('layer-overlays');
      container.innerHTML = '';

      // 1. Multi-segment Link Draft Preview
      if (state.linkDraft) {
        const src = state.entities.find(e => e.id === state.linkDraft.sourceId);
        if (src) {
          const pts = [{ x: src.x, y: src.y }, ...state.linkDraft.waypoints, state.linkDraft.cursor];
          const pathD = buildSmoothPath(pts, true);

          const previewPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          previewPath.setAttribute('d', pathD);
          previewPath.setAttribute('fill', 'none');
          previewPath.setAttribute('stroke', '#2563eb');
          previewPath.setAttribute('stroke-width', '2.5');
          previewPath.setAttribute('stroke-dasharray', '6,4');
          container.appendChild(previewPath);

          state.linkDraft.waypoints.forEach(wp => {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            c.setAttribute('cx', wp.x);
            c.setAttribute('cy', wp.y);
            c.setAttribute('r', '5');
            c.setAttribute('fill', '#2563eb');
            c.setAttribute('stroke', '#ffffff');
            c.setAttribute('stroke-width', '2');
            container.appendChild(c);
          });
        }
      }

      // 1b. Freeform custom-shape draft preview
      if (interaction.freeformDraft && interaction.freeformDraft.points.length) {
        const fd = interaction.freeformDraft;
        const pts = [...fd.points, fd.cursor || fd.points[fd.points.length - 1]];
        const pp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        pp.setAttribute('d', pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + (fd.canClose ? ` L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}` : ''));
        pp.setAttribute('fill', fd.canClose ? 'rgba(37,99,235,.14)' : 'none');
        pp.setAttribute('stroke', fd.canClose ? '#16a34a' : '#2563eb');
        pp.setAttribute('stroke-width', '2.5');
        pp.setAttribute('stroke-dasharray', '6,4');
        pp.setAttribute('stroke-linejoin', 'round');
        container.appendChild(pp);
        fd.points.forEach((p, i) => {
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
          c.setAttribute('r', i === 0 && fd.canClose ? '8' : '5');
          c.setAttribute('fill', i === 0 ? (fd.canClose ? '#16a34a' : '#d97706') : '#2563eb');
          c.setAttribute('stroke', '#ffffff'); c.setAttribute('stroke-width', '2');
          container.appendChild(c);
        });
      }

      // 1c. Smart alignment guides (khi kéo đối tượng gần cạnh/tâm đối tượng khác)
      if (interaction.smartGuides) {
        const sg = interaction.smartGuides;
        const mkLine = (x1, y1, x2, y2) => {
          const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          ln.setAttribute('x1', x1); ln.setAttribute('y1', y1);
          ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
          ln.setAttribute('stroke', '#ec4899'); ln.setAttribute('stroke-width', '1.5');
          ln.setAttribute('stroke-dasharray', '6,3');
          ln.style.pointerEvents = 'none';
          container.appendChild(ln);
        };
        (sg.x || []).forEach((gx) => mkLine(gx, sg.y0 - 24, gx, sg.y1 + 24));
        (sg.y || []).forEach((gy) => mkLine(sg.x0 - 24, gy, sg.x1 + 24, gy));
      }

      // 2. Marquee Selection Box
      if (interaction.mode === 'marquee' && interaction.marqueeRect) {
        const r = interaction.marqueeRect;
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', r.x);
        rect.setAttribute('y', r.y);
        rect.setAttribute('width', r.width);
        rect.setAttribute('height', r.height);
        rect.setAttribute('fill', 'rgba(37, 99, 235, 0.12)');
        rect.setAttribute('stroke', '#2563eb');
        rect.setAttribute('stroke-width', '1.5');
        rect.setAttribute('stroke-dasharray', '5,3');
        container.appendChild(rect);
      }
    }

    function updateStatsAndBars() {
      document.getElementById('stats-badge').textContent = `${state.entities.length} thực thể • ${state.links.length} liên kết`;
      document.getElementById('layer-count').textContent = state.layers.length;
      renderLayersList();
      renderQuickActionBar();
      if (typeof renderMinimap === 'function') { try { renderMinimap(); } catch (_) {} }
    }

    function renderQuickActionBar() {
      const bar = document.getElementById('quick-bar-content');
      const sel = state.selection;

      if (!sel.type || sel.ids.length === 0) {
        bar.innerHTML = `<span class="opacity-75">💡 <b>1-Click</b> chọn • <b>Kéo</b> di chuyển • <b>Double-Click / Chuột phải</b> mở Menu tắt & Sửa • <b>Double-Click</b> mở menu thao tác; dùng công cụ <b>Điểm uốn</b> để đặt tại vị trí click trên dây.</span>`;
        if (window.reapplyActiveLang) window.reapplyActiveLang(); return;
      }

      if (sel.type === 'mixed' || (sel.type === 'textbox' && sel.ids.length > 1)) {
        const _items = (typeof anbSelectionItems === 'function') ? anbSelectionItems() : [];
        const _nEnt = _items.filter(x => x.kind === 'entity').length;
        const _nTb = _items.filter(x => x.kind === 'textbox').length;
        bar.innerHTML = `
          <span class="font-semibold text-blue-600">Đã chọn nhóm ${_items.length} đối tượng${_nEnt ? ` (${_nEnt} thực thể` : ''}${_nEnt && _nTb ? ', ' : ''}${_nTb ? `${_nTb} hộp văn bản${_nEnt ? ')' : ''}` : ''}${_nEnt && !_nTb && _nEnt ? ')' : ''}:</span>
          ${typeof alignButtonsHTML === 'function' ? alignButtonsHTML() : ''}
          <button type="button" onclick="toggleAutoLayoutMenu(event)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Dàn trang tự động vùng chọn / toàn trang">🪄 Dàn trang ▾</button>
          <button onclick="copySelectedFormat()" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Sao chép định dạng từ đối tượng đầu tiên trong vùng chọn (Ctrl+Alt+C)">🖌 Sao chép định dạng</button>
          <button type="button" onclick="pasteSelectedFormat()" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Dán định dạng đã sao chép lên mọi đối tượng cùng loại trong vùng chọn (Ctrl+Alt+V)">🖌 Dán định dạng cho nhóm</button>
          <button onclick="anbToggleLockSelection()" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800">🔒 Khóa/Mở nhóm</button>
          <button onclick="deleteSelected()" class="px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-200 font-medium">🗑️ Xóa nhóm</button>
        `;
        if (window.reapplyActiveLang) window.reapplyActiveLang(); return;
      }

      if (sel.type === 'multi') {
        const firstEnt = state.entities.find(e => e.id === sel.ids[0]);
        const groupHex = normalizeHexColor(firstEnt?.fillColor);
        bar.innerHTML = `
          <span class="font-semibold text-blue-600">Đã chọn nhóm ${sel.ids.length} thực thể:</span>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Đổi màu nền toàn bộ nhóm đang chọn">
            <span>🎨 Nền</span>
            ${colorSwatchButton(firstEnt?.fillColor, "openBatchColorPalette(this,'fill')", 'Chọn màu nền')}
          </span>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Đổi màu viền toàn bộ nhóm (Trong suốt = bỏ viền)">
            <span>🖍 Màu viền</span>
            ${colorSwatchButton(firstEnt?.strokeColor, "openBatchColorPalette(this,'stroke')", 'Chọn màu viền')}
          </span>
          <button onclick="commitBatchFillColor('transparent')" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Đặt nền trong suốt cho nhóm">◻ Trong suốt</button>
          <label class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Độ dày viền nhóm (0–50 px)">▭ Viền <input type="number" min="0" max="50" step="0.5" value="${firstEnt?.borderWidth ?? 3.5}" onchange="batchSetBorderWidth(this.value)" class="w-12 bg-transparent text-xs outline-none text-right" />px</label>
          <span class="inline-flex items-center gap-0.5">
            <button onpointerdown="startContinuousRotate(event,'multi',state.selection.ids,-1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay -90° · Nhấn giữ xoay liên tục">↺</button>
            <button onpointerdown="startContinuousRotate(event,'multi',state.selection.ids,1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay +90° · Nhấn giữ xoay liên tục">↻</button>
            <button onclick="resetRotation('multi',state.selection.ids)" class="px-1.5 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]" title="Đặt lại góc xoay 0°">0°</button>
          </span>
          ${typeof alignButtonsHTML === 'function' ? alignButtonsHTML() : ''}
          <span class="inline-flex items-center gap-0.5">
            <button onclick="flipSelection('multi',state.selection.ids,'x')" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Lật ngang (trái ↔ phải)">⇋</button>
            <button onclick="flipSelection('multi',state.selection.ids,'y')" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Lật dọc (trên ↔ dưới)">⥮</button>
          </span>
          <button type="button" onclick="toggleAutoLayoutMenu(event)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Dàn trang tự động vùng chọn / toàn trang">🪄 Dàn trang ▾</button>
          <button onclick="copySelectedFormat()" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Sao chép định dạng từ thực thể đầu tiên trong nhóm (Ctrl+Alt+C)">🖌 Sao chép định dạng</button>
          <button type="button" onclick="pasteSelectedFormat()" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Dán định dạng đã sao chép lên mọi thực thể trong nhóm (Ctrl+Alt+V)">🖌 Dán định dạng cho nhóm</button>
          <button onclick="batchSetConfirm(true)" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">✓ Xác nhận (Solid)</button>
          <button onclick="batchSetConfirm(false)" class="px-2 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium">⋯ Chưa xác nhận (Dashed)</button>
          <button onclick="batchToggleLock()" class="px-2 py-1 rounded border hover:bg-slate-100">🔒 Khóa/Mở nhóm</button>
          <button onclick="deleteSelected()" class="px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-200 font-medium">🗑️ Xóa nhóm</button>
        `;
        if (window.reapplyActiveLang) window.reapplyActiveLang(); return;
      }

      if (sel.type === 'entity') {
        const ent = state.entities.find(e => e.id === sel.ids[0]);
        if (!ent) return;
        const fillHex = normalizeHexColor(ent.fillColor);
        const isTransparent = ent.fillColor === 'transparent' || ent.fillColor === 'none';
        const displayBadge = ent.customSvg && typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY[ent.customSvg]
          ? `<span class="inline-flex items-center justify-center w-4 h-4 align-middle mr-0.5">${renderCustomSvgInline(ent.customSvg, 16, 12)}</span>`
          : escapeHTML(ent.icon || '');
        const displayLabel = escapeHTML((ent.name || ent.shapeText || (ent.diagramShape ? 'Khối sơ đồ' : 'Thực thể')).replace(/\n/g, ' '));
        bar.innerHTML = `
          <span class="font-semibold text-blue-600 truncate max-w-[150px]">${displayBadge} ${displayLabel}</span>
          <button onclick="openEditModal('entity', '${ent.id}')" class="px-2 py-1 rounded bg-blue-600 text-white font-medium">✏️ Sửa chi tiết</button>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Đổi màu nền hình (bảng màu chọn nhanh)">
            <span>🎨 Nền</span>
            ${colorSwatchButton(ent.fillColor, "openEntityColorPalette(this,'" + ent.id + "','fill')", 'Chọn màu nền')}
          </span>
          <button onclick="commitEntityFillColor('${ent.id}', '${isTransparent ? '#ffffff' : 'transparent'}')" class="px-2 py-1 rounded border ${isTransparent ? 'bg-blue-100 border-blue-400 font-semibold text-blue-700' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}" title="Bật/tắt nền trong suốt">${isTransparent ? '◼ Nền trắng' : '◻ Trong suốt'}</button>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Màu viền (chọn Trong suốt để bỏ viền)">
            <span>🖍 Màu viền</span>
            ${colorSwatchButton(ent.strokeColor, "openEntityColorPalette(this,'" + ent.id + "','stroke')", 'Chọn màu viền')}
          </span>
          <label class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Độ dày viền đối tượng (0–50 px; 0 = ẩn viền)">▭ Viền <input type="number" min="0" max="50" step="0.5" value="${ent.borderWidth ?? 3.5}" onchange="setEntityBorderWidth('${ent.id}', this.value)" class="w-12 bg-transparent text-xs outline-none text-right" />px</label>
          <span class="inline-flex items-center gap-0.5">
            <button onpointerdown="startContinuousRotate(event,'entity',['${ent.id}'],-1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay -90° · Nhấn giữ xoay liên tục">↺</button>
            <button onpointerdown="startContinuousRotate(event,'entity',['${ent.id}'],1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay +90° · Nhấn giữ xoay liên tục">↻</button>
            <button onclick="resetRotation('entity',['${ent.id}'])" class="px-1.5 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]" title="Đặt lại góc xoay 0°">${Math.round(ent.rotation || 0)}°</button>
          </span>
          <span class="inline-flex items-center gap-0.5">
            <button onclick="flipSelection('entity',['${ent.id}'],'x')" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none ${ent.flipX ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Lật ngang (trái ↔ phải)">⇋</button>
            <button onclick="flipSelection('entity',['${ent.id}'],'y')" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none ${ent.flipY ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Lật dọc (trên ↔ dưới)">⥮</button>
          </span>
          ${INNER_FILL_SHAPES.includes(ent.shape) ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Màu phần bên trong / phần giao nhau">
            <span>🎯 Trong</span>
            ${colorSwatchButton(ent.innerFillColor, "openEntityColorPalette(this,'" + ent.id + "','inner')", 'Chọn màu phần trong')}
            <button onclick="commitEntityInnerFill('${ent.id}', '${(!ent.innerFillColor || ent.innerFillColor === 'transparent') ? '#fde68a' : 'transparent'}')" class="px-1.5 rounded border ${(!ent.innerFillColor || ent.innerFillColor === 'transparent') ? 'bg-blue-100 border-blue-400 text-blue-700 font-semibold' : ''}" title="Bật/tắt phần bên trong trong suốt">${(!ent.innerFillColor || ent.innerFillColor === 'transparent') ? '◼ Tô màu' : '◻ Trong suốt'}</button>
          </span>` : ''}
          ${(ent.shapeText && ent.shapeText.trim()) ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Chữ bên trong hình: font · cỡ (trống = tự khớp) · màu">
            <span>Aa</span>
            <select onchange="setEntityShapeText('${ent.id}','family',this.value)" class="bg-transparent text-xs outline-none max-w-[70px]"><option value="Inter, Arial, sans-serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Inter, Arial, sans-serif'?'selected':''}>Inter</option><option value="Arial, sans-serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Arial, sans-serif'?'selected':''}>Arial</option><option value="Georgia, serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Georgia, serif'?'selected':''}>Georgia</option><option value="Tahoma, sans-serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Tahoma, sans-serif'?'selected':''}>Tahoma</option><option value="Times New Roman, serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Times New Roman, serif'?'selected':''}>Times</option><option value="Verdana, sans-serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Verdana, sans-serif'?'selected':''}>Verdana</option><option value="Noto Sans Lao Looped, Arial, sans-serif" ${(ent.shapeFontFamily||ent.fontFamily||'Inter, Arial, sans-serif')==='Noto Sans Lao Looped, Arial, sans-serif'?'selected':''}>Noto Lao</option></select>
            <input type="number" min="4" max="200" step="1" placeholder="Tự khớp" value="${ent.shapeFontSize > 0 ? Math.round(ent.shapeFontSize * (Math.min(ent.width||74, ent.height||74) / (ent.shapeFontRef > 0 ? ent.shapeFontRef : Math.min(ent.width||74, ent.height||74)))) : ''}" onchange="setEntityShapeText('${ent.id}','size',this.value)" class="w-11 bg-transparent text-xs outline-none text-right" />
            ${colorSwatchButton(ent.shapeTextColor || ent.textColor || "#0f172a", "openEntityColorPalette(this,'" + ent.id + "','text')", 'Chọn màu chữ')}
          </span>
          <span class="inline-flex items-center gap-0.5" title="Định dạng chữ trong hình">
            <button onclick="setEntityShapeText('${ent.id}','bold')" class="px-1.5 py-0.5 rounded border font-bold ${ent.shapeBold !== false ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="In đậm (Bold)">B</button>
            <button onclick="setEntityShapeText('${ent.id}','italic')" class="px-1.5 py-0.5 rounded border italic ${ent.shapeItalic ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="In nghiêng (Italic)">I</button>
            <button onclick="setEntityShapeText('${ent.id}','underline')" class="px-1.5 py-0.5 rounded border underline ${ent.shapeUnderline ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Gạch chân (Underline)">U</button>
            <button onclick="setEntityShapeText('${ent.id}','normal')" class="px-1.5 py-0.5 rounded border text-[11px]" title="Chữ thường (bỏ đậm / nghiêng / gạch chân)">Chữ thường</button>
            <button onclick="setEntityShapeText('${ent.id}','wrap')" class="px-1.5 py-0.5 rounded border text-[11px] ${ent.shapeWrap ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Tự xuống dòng theo bề rộng hình (Wrap text)">↵ Xuống dòng</button>
            ${['left','center','right'].map(a => `<button onclick="setEntityShapeText('${ent.id}','align','${a}')" class="px-1 py-0.5 rounded border ${((ent.shapeAlign || 'center') === a) ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="${a === 'left' ? 'Căn trái' : a === 'right' ? 'Căn phải' : 'Căn giữa'}">${alignIconSvg(a)}</button>`).join('')}
          </span>` : ''}
          ${ent.shape === 'custom' ? `<button onclick="toggleCustomSmooth('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Làm mềm các cạnh của hình tự vẽ (đường cong Catmull-Rom đóng kín)">〰️ Làm mềm: ${ent.customSmooth ? 'Bật' : 'Tắt'}</button><button onclick="startFreeformEdit('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Vẽ lại toàn bộ hình từ các đỉnh hiện tại">✏️ Vẽ lại hình</button><button onclick="saveEntityToCustomLibrary('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Lưu hình tự vẽ này vào thư viện hình tùy chỉnh">💾 Lưu thư viện hình</button>` : ''}
          <button onclick="copyEntityFormat('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Sao chép định dạng (màu, viền, font) để dán sang đối tượng khác (Ctrl+Alt+C)">🖌 Sao chép định dạng</button>
          <button onclick="pasteEntityFormat('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Dán định dạng đã sao chép (Ctrl+Alt+V)">🖌 Dán</button>
          <button onclick="openSymbolLibrary()" class="px-2 py-1 rounded border hover:bg-slate-100">😀 Biểu tượng</button>
          <button onclick="startLinkFromEntity('${ent.id}')" class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">🔗 Nối liên kết</button>
          <button onclick="toggleConfirm('entity', '${ent.id}')" class="px-2 py-1 rounded border font-medium ${ent.confirmed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}">
            ${ent.confirmed ? '✓ Đã xác nhận (Solid)' : '⋯ Nghi vấn (Dashed)'}
          </button>
          <button onclick="cycleEntityShape('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100">⬡ Đổi hình (${escapeHTML(ent.shape || 'circle')})</button>
          <button onclick="triggerEntityImageUpload('${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100">🖼️ Thay ảnh</button>
          <button onclick="toggleLock('entity', '${ent.id}')" class="px-2 py-1 rounded border hover:bg-slate-100">${ent.locked ? '🔓 Mở khóa' : '🔒 Khóa'}</button>
          <button onclick="deleteSelected()" class="px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-200">🗑️</button>
        `;
        if (window.reapplyActiveLang) window.reapplyActiveLang(); return;
      }

      if (sel.type === 'link') {
        const lnk = state.links.find(l => l.id === sel.ids[0]);
        if (!lnk) return;
        bar.innerHTML = `
          <span class="font-semibold text-blue-600">🔗 Liên kết:</span>
          <button onclick="openEditModal('link', '${lnk.id}')" class="px-2 py-1 rounded bg-blue-600 text-white font-medium">✏️ Sửa nhãn</button>
          <label class="inline-flex items-center gap-1 px-2 py-1 rounded border" title="Màu dây nối">🎨 <input type="color" value="${normalizeHexColor(lnk.color || '#1e293b')}" onchange="setLinkColor('${lnk.id}', this.value)" class="w-6 h-6 border-0 bg-transparent cursor-pointer p-0" /></label>
          <label class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Độ dày dây nối (0.5–100 px, tự scale đầu mũi tên)">↔ <input type="number" min="0.5" max="100" step="0.5" value="${Number(lnk.width || 2.5)}" onchange="setLinkWidth('${lnk.id}', this.value)" class="w-14 bg-transparent text-xs outline-none text-right" />px</label>
          <button onclick="toggleConfirm('link', '${lnk.id}')" class="px-2 py-1 rounded border font-medium ${lnk.confirmed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}">
            ${lnk.confirmed ? '✓ Confirm (Nét liền)' : '⋯ Unconfirm (Nét đứt)'}
          </button>
          <button onclick="setLinkArrow('${lnk.id}', 'right')" class="px-2 py-1 rounded border ${lnk.arrowMode === 'right' ? 'bg-blue-100 border-blue-400 font-bold' : ''}">→</button>
          <button onclick="setLinkArrow('${lnk.id}', 'left')" class="px-2 py-1 rounded border ${lnk.arrowMode === 'left' ? 'bg-blue-100 border-blue-400 font-bold' : ''}">←</button>
          <button onclick="setLinkArrow('${lnk.id}', 'both')" class="px-2 py-1 rounded border ${lnk.arrowMode === 'both' ? 'bg-blue-100 border-blue-400 font-bold' : ''}">↔</button>
          <button onclick="setLinkArrow('${lnk.id}', 'none')" class="px-2 py-1 rounded border ${lnk.arrowMode === 'none' ? 'bg-blue-100 border-blue-400 font-bold' : ''}">✕ Mũi tên</button>
          <button onclick="reverseLinkDirection('${lnk.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Đảo chiều liên kết">⇄ Đảo chiều</button>
          <button onclick="toggleLinkCurved('${lnk.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Nhấp để đổi kiểu đường: uốn mềm / gấp khúc / góc vuông">${(typeof linkRouteOf === 'function' && linkRouteOf(lnk) === 'elbow') ? '⌐ Góc vuông' : (lnk.curved !== false ? '〰️ Uốn mềm' : '📐 Gấp khúc')}</button>
          <span class="inline-flex items-center gap-0.5">
            <button onpointerdown="startContinuousRotate(event,'link',['${lnk.id}'],-1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay nhãn -90° · Nhấn giữ xoay liên tục">↺</button>
            <button onpointerdown="startContinuousRotate(event,'link',['${lnk.id}'],1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay nhãn +90° · Nhấn giữ xoay liên tục">↻</button>
            <button onclick="resetRotation('link',['${lnk.id}'])" class="px-1.5 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]" title="Đặt lại góc nhãn 0°">${Math.round(lnk.labelAngle || 0)}°</button>
          </span>
          <button onclick="alignLinkLabel('${lnk.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Xoay nhãn song song đường dây">🧭 Căn nhãn</button>
          <button onclick="resetLinkLabelOffsets('${lnk.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Đặt nhãn về đúng điểm giữa đường liên kết">↺ Nhãn về đường</button>
          <button onclick="deleteSelected()" class="px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-200">🗑️</button>
        `;
        if (window.reapplyActiveLang) window.reapplyActiveLang(); return;
      }

      if (sel.type === 'textbox') {
        const tb = state.textboxes.find(t => t.id === sel.ids[0]);
        if (!tb) return;
        const tbFamily = tb.fontFamily || 'Inter, Arial, sans-serif';
        const tbBold = Boolean(tb.bold || tb.fontWeight === 'bold' || Number(tb.fontWeight) >= 600);
        const tbItalic = Boolean(tb.italic || tb.fontStyle === 'italic');
        const tbUnder = Boolean(tb.underline || tb.textDecoration === 'underline');
        const tbWrap = tb.wrapText !== false && tb.wrap !== false;
        const tbAlign = tb.textAlign || tb.align || 'left';
        bar.innerHTML = `
          <span class="font-semibold text-blue-600">🏷️ Hộp văn bản:</span>
          <button onclick="openEditModal('textbox', '${tb.id}')" class="px-2 py-1 rounded bg-blue-600 text-white font-medium">✏️ Sửa nội dung</button>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Font chữ · Cỡ chữ · Màu chữ">
            <span>Aa</span>
            <select onchange="setTextboxFormat('${tb.id}','family',this.value)" class="bg-transparent text-xs outline-none max-w-[70px]">
              <option value="Inter, Arial, sans-serif" ${tbFamily==='Inter, Arial, sans-serif'?'selected':''}>Inter</option>
              <option value="Arial, sans-serif" ${tbFamily==='Arial, sans-serif'?'selected':''}>Arial</option>
              <option value="Georgia, serif" ${tbFamily==='Georgia, serif'?'selected':''}>Georgia</option>
              <option value="Tahoma, sans-serif" ${tbFamily==='Tahoma, sans-serif'?'selected':''}>Tahoma</option>
              <option value="Times New Roman, serif" ${tbFamily==='Times New Roman, serif'?'selected':''}>Times</option>
              <option value="Verdana, sans-serif" ${tbFamily==='Verdana, sans-serif'?'selected':''}>Verdana</option><option value="Noto Sans Lao Looped, Arial, sans-serif" ${tbFamily==='Noto Sans Lao Looped, Arial, sans-serif'?'selected':''}>Noto Lao</option>
            </select>
            <input type="number" min="7" max="96" step="1" value="${Number(tb.fontSize) || 14}" onchange="setTextboxFormat('${tb.id}','size',this.value)" class="w-11 bg-transparent text-xs outline-none text-right" />
            <input type="color" value="${normalizeHexColor(tb.textColor, '#0f172a')}" onchange="setTextboxFormat('${tb.id}','color',this.value)" class="w-5 h-5 border-0 bg-transparent cursor-pointer p-0" title="Màu chữ" />
          </span>
          <span class="inline-flex items-center gap-0.5" title="Định dạng văn bản">
            <button onclick="setTextboxFormat('${tb.id}','bold')" class="px-1.5 py-0.5 rounded border font-bold ${tbBold ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="In đậm (Bold)">B</button>
            <button onclick="setTextboxFormat('${tb.id}','italic')" class="px-1.5 py-0.5 rounded border italic ${tbItalic ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="In nghiêng (Italic)">I</button>
            <button onclick="setTextboxFormat('${tb.id}','underline')" class="px-1.5 py-0.5 rounded border underline ${tbUnder ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Gạch chân (Underline)">U</button>
            <button onclick="setTextboxFormat('${tb.id}','normal')" class="px-1.5 py-0.5 rounded border text-[11px]" title="Chữ thường">Chữ thường</button>
            <button onclick="setTextboxFormat('${tb.id}','wrap')" class="px-1.5 py-0.5 rounded border text-[11px] ${tbWrap ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Tự xuống dòng (Wrap text)">↵ Xuống dòng</button>
            ${['left','center','right'].map(a => `<button onclick="setTextboxFormat('${tb.id}','align','${a}')" class="px-1 py-0.5 rounded border ${(tbAlign === a) ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="${a === 'left' ? 'Căn trái' : a === 'right' ? 'Căn phải' : 'Căn giữa'}">${alignIconSvg(a)}</button>`).join('')}
            <button onclick="setTextboxFormat('${tb.id}','align','justify')" class="px-1 py-0.5 rounded border ${tbAlign === 'justify' ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="Dàn đều hai biên (Justify)">⇔</button>
            ${[['top','Căn trên','⤒'],['middle','Căn giữa theo chiều dọc','⇕'],['bottom','Căn dưới','⤓']].map(([v,t,ic]) => `<button onclick="setTextboxFormat('${tb.id}','vAlign','${v}')" class="px-1 py-0.5 rounded border ${((tb.verticalAlign || 'top') === v) ? 'bg-blue-100 border-blue-400 text-blue-700' : ''}" title="${t}">${ic}</button>`).join('')}
            <button onclick="toggleTextboxList('${tb.id}','bullet')" class="px-1.5 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Danh sách dấu đầu dòng (Bulleted list)">•≡</button>
            <button onclick="toggleTextboxList('${tb.id}','numbered')" class="px-1.5 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Danh sách số (Numbered list)">1.</button>
            <button onclick="toggleTextboxList('${tb.id}','none')" class="px-1.5 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Gỡ định dạng danh sách">⦸</button>
            <button onclick="copyTextboxFormat('${tb.id}')" class="px-1.5 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Sao chép định dạng hộp chữ (Ctrl+Alt+C)">🖌⧉</button>
            <button onclick="pasteTextboxFormat('${tb.id}')" class="px-1.5 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" title="Dán định dạng hộp chữ (Ctrl+Alt+V)">🖌📥</button>
          </span>
          <label class="inline-flex items-center gap-1 px-2 py-0.5 rounded border" title="Độ dày viền hộp văn bản (0–50 px; 0 = ẩn viền)">▭ Viền <input type="number" min="0" max="50" step="0.5" value="${tb.borderWidth ?? 1.4}" onchange="setTextboxBorderWidth('${tb.id}', this.value)" class="w-12 bg-transparent text-xs outline-none text-right" />px</label>
          <span class="inline-flex items-center gap-0.5">
            <button onpointerdown="startContinuousRotate(event,'textbox',['${tb.id}'],-1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay -90° · Nhấn giữ xoay liên tục">↺</button>
            <button onpointerdown="startContinuousRotate(event,'textbox',['${tb.id}'],1)" class="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="Nhấp xoay +90° · Nhấn giữ xoay liên tục">↻</button>
            <button onclick="resetRotation('textbox',['${tb.id}'])" class="px-1.5 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]" title="Đặt lại góc xoay 0°">${Math.round(tb.rotation || 0)}°</button>
          </span>
          ${tb.attachedLinkId ? `<button onclick="alignAttachedTextboxLabel('${tb.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Xoay hộp chữ song song đường liên kết">🧭 Căn nhãn</button><button onclick="resetAttachedTextboxLabel('${tb.id}')" class="px-2 py-1 rounded border hover:bg-slate-100" title="Đặt hộp chữ về điểm giữa đường liên kết">↺ Nhãn về đường</button>` : ''}
          <button onclick="toggleConfirm('textbox', '${tb.id}')" class="px-2 py-1 rounded border">${tb.confirmed ? '✓ Viền liền' : '⋯ Viền đứt'}</button>
          <button onclick="toggleLock('textbox', '${tb.id}')" class="px-2 py-1 rounded border">${tb.locked ? '🔓 Mở khóa' : '🔒 Khóa'}</button>
          <button onclick="deleteSelected()" class="px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-200">🗑️</button>
        `;
      }
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }

    /*************************************************************************
     * POINTER, TOUCH, DOUBLE-CLICK & CONTEXT MENU EVENTS
     *************************************************************************/
    /* ===== END MODULE: render ===== */
