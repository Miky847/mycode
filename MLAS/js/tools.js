// ============================================================================
// js/tools.js — Sự kiện chuột/cảm ứng/bàn phím & thao tác tạo/sửa đối tượng
// ============================================================================

    /* ===== MODULE: tools ===== */
    // Hút căn chỉnh thông minh khi kéo: trả về dx/dy đã hút về cạnh/tâm đối tượng khác + đường dẫn để vẽ.
    function anbBoxOf(kind, obj, cx, cy) {
      let w = Math.max(10, Number(obj.width) || 74), h = Math.max(10, Number(obj.height) || 60);
      if (kind === 'entity' && typeof anbRotatedSize === 'function') { const s = anbRotatedSize(obj); w = s.w; h = s.h; }
      return { kind, id: obj.id, cx, cy, w, h, x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
    }
    function anbSmartSnapAdjust(initialBoxes, movingKeys, dx, dy) {
      const res = { dx, dy, snapped: false, guides: null };
      if (!state.diagram || state.diagram.smartGuides === false) return res;
      const thr = 8 / (state.viewport.scale || 1);
      const boxes = initialBoxes.map((b) => ({ ...b, cx: b.cx + dx, cy: b.cy + dy, x0: b.x0 + dx, x1: b.x1 + dx, y0: b.y0 + dy, y1: b.y1 + dy }));
      const mX0 = Math.min(...boxes.map((b) => b.x0)), mX1 = Math.max(...boxes.map((b) => b.x1));
      const mY0 = Math.min(...boxes.map((b) => b.y0)), mY1 = Math.max(...boxes.map((b) => b.y1));
      const mCX = (mX0 + mX1) / 2, mCY = (mY0 + mY1) / 2;
      const others = [];
      const collect = (kind, obj) => {
        if (movingKeys.has(kind + ':' + obj.id)) return;
        if (typeof isLayerVisible === 'function' && !isLayerVisible(obj.layerId)) return;
        let cx = obj.x, cy = obj.y;
        if (kind === 'textbox' && obj.attachedLinkId && typeof anbItemBBox === 'function') {
          const bb = anbItemBBox({ kind, id: obj.id }); if (bb) { cx = bb.cx; cy = bb.cy; }
        }
        others.push(anbBoxOf(kind, obj, cx, cy));
      };
      state.entities.forEach((e) => collect('entity', e));
      state.textboxes.forEach((t) => collect('textbox', t));
      let bestX = null, bestY = null;
      const mEdgesX = [mX0, mCX, mX1], mEdgesY = [mY0, mCY, mY1];
      others.forEach((o) => {
        [o.x0, o.cx, o.x1].forEach((ox) => mEdgesX.forEach((mx) => {
          const d = ox - mx;
          if (Math.abs(d) <= thr && (!bestX || Math.abs(d) < Math.abs(bestX.d))) bestX = { d, at: ox };
        }));
        [o.y0, o.cy, o.y1].forEach((oy) => mEdgesY.forEach((my) => {
          const d = oy - my;
          if (Math.abs(d) <= thr && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d, at: oy };
        }));
      });
      if (bestX) { res.dx += bestX.d; res.snapped = true; }
      if (bestY) { res.dy += bestY.d; res.snapped = true; }
      if (res.snapped) {
        res.guides = {
          x: bestX ? [bestX.at] : [],
          y: bestY ? [bestY.at] : [],
          x0: mX0 + res.dx, x1: mX1 + res.dx,
          y0: mY0 + res.dy, y1: mY1 + res.dy
        };
      }
      return res;
    }

    function setupPointerEvents() {
      const svg = document.getElementById('diagram-svg');

      // Prevent browser default context menu inside SVG and show our custom ANB shortcut menu
      svg.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const hit = detectHitTarget(e.target);

        // Xóa đỉnh hình tự do bằng chuột phải lên tay nắm đỉnh
        if (hit.type === 'custom-vertex') {
          const ent = state.entities.find(x => x.id === hit.id);
          if (ent && Array.isArray(ent.customPath)) {
            if (ent.customPath.length <= 3) { showToast('Hình cần ít nhất 3 đỉnh.'); return; }
            pushHistory();
            ent.customPath.splice(hit.vertexIndex, 1);
            renderAll(); scheduleAutosave();
            showToast('Đã xóa đỉnh hình.');
          }
          return;
        }

        // If right-clicking a waypoint handle, remove that waypoint immediately!
        if (hit.type === 'waypoint') {
          pushHistory();
          const link = state.links.find(l => l.id === hit.linkId);
          if (link && Array.isArray(link.waypoints)) {
            link.waypoints.splice(hit.waypointIndex, 1);
            renderAll();
            scheduleAutosave();
            showToast('Đã xóa điểm uốn');
          }
          return;
        }

        if (hit.type === 'entity' || hit.type === 'link' || hit.type === 'link-label' || hit.type === 'textbox') {
          const realType = hit.type === 'link-label' ? 'link' : hit.type;
          state.selection = { type: realType, ids: [hit.id] };
          renderAll();
          showContextMenu(e.clientX, e.clientY, realType, hit.id);
        } else {
          const canvasPt = clientToCanvas(e.clientX, e.clientY);
          showCanvasContextMenu(e.clientX, e.clientY, canvasPt);
        }
      });

      // Pointer Down (Mouse + Touch unified). Detect a double press here,
      // before the normal selection handler re-renders and detaches the SVG node.
      let lastPrimaryPress = null;
      let lastCanvasPress = null;
      svg.addEventListener('pointerdown', (e) => {
        if (e.button === 2) return; // Right-click handled by contextmenu
        closeAllMenus();

        const pt = clientToCanvas(e.clientX, e.clientY);
        const hit = detectHitTarget(e.target);

        if (e.pointerType === 'mouse' && e.button === 0 && state.tool === 'select' &&
            ['entity', 'link', 'link-label', 'textbox'].includes(hit.type)) {
          const now = Date.now();
          const sameTarget = lastPrimaryPress && lastPrimaryPress.type === hit.type && lastPrimaryPress.id === hit.id;
          const quickEnough = lastPrimaryPress && now - lastPrimaryPress.time <= 500;
          const closeEnough = lastPrimaryPress && Math.hypot(e.clientX - lastPrimaryPress.x, e.clientY - lastPrimaryPress.y) <= 8;
          if (sameTarget && quickEnough && closeEnough) {
            e.preventDefault();
            e.stopImmediatePropagation();
            lastPrimaryPress = null;
            const realType = hit.type === 'link-label' ? 'link' : hit.type;
            state.selection = { type: realType, ids: [hit.id] };
            interaction.mode = null;
            renderAll();
            showContextMenu(e.clientX, e.clientY, realType, hit.id);
            return;
          }
          lastPrimaryPress = { type: hit.type, id: hit.id, time: now, x: e.clientX, y: e.clientY };
        } else if (e.pointerType === 'mouse' && e.button === 0) {
          lastPrimaryPress = null;
        }

        // Double-click nền trống (chỉ chuột, khi đang ở Chọn/Kéo nền): chuyển qua lại 2 công cụ này.
        // Không áp dụng khi đang vẽ dở, giữ phím bổ trợ (kéo khung chọn cộng dồn), hay trên cảm ứng.
        if (e.pointerType === 'mouse' && e.button === 0 && (state.tool === 'select' || state.tool === 'pan') &&
            hit.type === 'canvas' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey &&
            !state.linkDraft && !interaction.freeformDraft && !state.activeFavoritePlacement) {
          const now = Date.now();
          const isDoubleCanvas = lastCanvasPress && now - lastCanvasPress.time <= 500 &&
            Math.hypot(e.clientX - lastCanvasPress.x, e.clientY - lastCanvasPress.y) <= 8;
          if (isDoubleCanvas) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const vpBefore = lastCanvasPress.viewport;
            lastCanvasPress = null;
            const nextTool = state.tool === 'pan' ? 'select' : 'pan';
            if (nextTool === 'select' && vpBefore) {
              state.viewport.x = vpBefore.x; state.viewport.y = vpBefore.y;
              updateViewportTransform();
            }
            interaction.mode = null;
            setTool(nextTool);
            showToast(nextTool === 'pan'
              ? 'Đã chuyển sang công cụ Kéo nền — double-click nền để quay lại Chọn'
              : 'Đã chuyển sang công cụ Chọn — double-click nền để kéo nền');
            return;
          }
          lastCanvasPress = { time: now, x: e.clientX, y: e.clientY, viewport: { x: state.viewport.x, y: state.viewport.y } };
        } else if (e.pointerType === 'mouse' && e.button === 0 && hit.type !== 'canvas') {
          lastCanvasPress = null;
        }

        // Reusable pinned-item placement mode: each click places a new independent copy.
        if (state.tool === 'place-favorite' && state.activeFavoritePlacement) {
          placeFavoriteAt(pt.x, pt.y, state.activeFavoritePlacement);
          return;
        }

        // 1. Multi-segment Link Drawing Mode
        if (state.tool === 'link') {
          if (hit.type === 'entity') {
            if (!state.linkDraft) {
              // Start new multi-segment link from Source Entity
              state.linkDraft = {
                sourceId: hit.id,
                waypoints: [],
                cursor: pt
              };
              document.getElementById('link-drawing-banner').classList.remove('hidden');
              renderOverlays();
            } else if (hit.id !== state.linkDraft.sourceId) {
              // Finish link on Target Entity
              pushHistory();
              const newLink = {
                id: 'l_' + Date.now(),
                source: state.linkDraft.sourceId,
                target: hit.id,
                label: 'Liên hệ',
                confirmed: true, verificationStatus: 'confirmed', relationType: 'unspecified', confidence: 0.8, validFrom: '', validTo: '', evidenceIds: [],
                arrowMode: 'right',
                curved: true,
                color: '#1e293b',
                width: 2.5,
                waypoints: state.linkDraft.waypoints,
                labelOffset: { x: 0, y: 0 },
                labelAngle: 0,
                layerId: state.activeLayerId
              };
              state.links.push(newLink);
              state.linkDraft = null;
              document.getElementById('link-drawing-banner').classList.add('hidden');
              state.selection = { type: 'link', ids: [newLink.id] };
              setTool('select');
              renderAll();
              syncCanvasToMermaid();
              scheduleAutosave();
              showToast('Đã tạo liên kết! Chọn dây để chỉnh mũi tên, màu, độ dày; dùng công cụ Điểm uốn để uốn dây.');
            }
          } else if (state.linkDraft) {
            // Clicked empty canvas while drawing link -> Add intermediate waypoint segment!
            state.linkDraft.waypoints.push({ x: Math.round(pt.x), y: Math.round(pt.y) });
            renderOverlays();
          }
          return;
        }

        // Dedicated waypoint placement mode: click directly on a relationship line.
        if (state.tool === 'waypoint') {
          if (hit.type === 'link' || hit.type === 'link-label') {
            addLinkWaypointAtPoint(hit.id, pt);
          } else {
            showToast('Hãy nhấp trực tiếp lên dây nối để đặt điểm uốn.');
          }
          return;
        }

        // 1b. Freeform custom-shape mode: click vertices, click near first vertex (or Enter) to close
        if (state.tool === 'freeform') {
          const draft = interaction.freeformDraft || (interaction.freeformDraft = { points: [], cursor: pt, canClose: false });
          const first = draft.points[0];
          const threshold = Math.max(10, 14 / (state.viewport.scale || 1));
          if (first && draft.points.length >= 3 && Math.hypot(pt.x - first.x, pt.y - first.y) <= threshold) {
            const pts = draft.points;
            const editId = draft.editId || null;
            interaction.freeformDraft = null;
            if (typeof finishFreeformShape === 'function') finishFreeformShape(pts, editId);
            setTool('select');
            renderOverlays();
          } else {
            draft.points.push({ x: Math.round(pt.x), y: Math.round(pt.y) });
            draft.cursor = pt;
            draft.canClose = false;
            renderOverlays();
          }
          return;
        }

        // 2. Add Entity Mode
        if (state.tool === 'add-entity') {
          spawnEntityAt(pt.x, pt.y, 'person_anon');
          setTool('select');
          return;
        }

        // 3. Add Textbox Mode
        if (state.tool === 'add-text') {
          spawnTextboxAt(pt.x, pt.y);
          setTool('select');
          return;
        }

        // 4. Pan Mode or Middle Mouse / Spacebar
        if (state.tool === 'pan' || e.button === 1 || interaction.spacePressed) {
          interaction.mode = 'pan';
          interaction.startScreen = { x: e.clientX, y: e.clientY };
          interaction.initialPositions = { x: state.viewport.x, y: state.viewport.y };
          svg.classList.add('panning');
          return;
        }

        // 5. Select / Manipulate Mode
        if (hit.type === 'custom-vertex' || hit.type === 'custom-segment') {
          const ent = state.entities.find(x => x.id === hit.id);
          if (!ent || !Array.isArray(ent.customPath) || ent.locked || isLayerLocked(ent.layerId)) return;
          if (hit.type === 'custom-vertex' && e.altKey) {
            if (ent.customPath.length <= 3) { showToast('Hình cần ít nhất 3 đỉnh.'); return; }
            pushHistory();
            ent.customPath.splice(hit.vertexIndex, 1);
            renderAll(); scheduleAutosave();
            showToast('Đã xóa đỉnh hình.');
            return;
          }
          pushHistory();
          let vIdx = hit.vertexIndex;
          if (hit.type === 'custom-segment') {
            const i = hit.segmentIndex, a = ent.customPath[i], b = ent.customPath[(i + 1) % ent.customPath.length];
            ent.customPath.splice(i + 1, 0, { x: Math.round(((a.x + b.x) / 2) * 10000) / 10000, y: Math.round(((a.y + b.y) / 2) * 10000) / 10000 });
            vIdx = i + 1;
          }
          interaction.mode = 'drag-custom-vertex';
          interaction.targetId = ent.id;
          interaction.vertexIndex = vIdx;
          interaction.startCanvas = pt;
          return;
        }

        if (hit.type === 'waypoint') {
          pushHistory();
          interaction.mode = 'drag-waypoint';
          interaction.targetId = hit.linkId;
          interaction.waypointIndex = hit.waypointIndex;
          return;
        }

        if (hit.type === 'resize') {
          pushHistory();
          interaction.mode = 'resize';
          interaction.targetId = hit.id;
          interaction.targetType = hit.targetType;
          interaction.startCanvas = pt;
          const obj = hit.targetType === 'entity'
            ? state.entities.find(x => x.id === hit.id)
            : state.textboxes.find(x => x.id === hit.id);
          interaction.initialPositions = { width: obj.width || 74, height: obj.height || 74 };
          return;
        }

        if (hit.type === 'rotate') {
          pushHistory();
          interaction.mode = 'rotate';
          interaction.targetId = hit.id;
          interaction.targetType = hit.targetType;
          return;
        }

        if (hit.type === 'link-label') {
          pushHistory();
          state.selection = { type: 'link', ids: [hit.id] };
          interaction.mode = 'drag-link-label';
          interaction.targetId = hit.id;
          interaction.startCanvas = pt;
          const link = state.links.find(l => l.id === hit.id);
          const _ld = (window.__anbLabelDelta && window.__anbLabelDelta[hit.id]) || { dx: 0, dy: 0 };
          interaction.initialPositions = {
            x: (link.labelOffset?.x || 0) + (_ld.dx || 0),
            y: (link.labelOffset?.y || 0) + (_ld.dy || 0)
          };
          renderAll();
          return;
        }

        if (hit.type === 'link') {
          state.selection = { type: 'link', ids: [hit.id] };
          renderAll();
          return;
        }

        if (hit.type === 'entity') {
          const ent = state.entities.find(x => x.id === hit.id);
          if (!ent) return;

          // Multi-select with Shift key or preserve existing group selection (hỗn hợp: thực thể + hộp chữ)
          if (e.shiftKey || e.ctrlKey || e.metaKey || window.anbMultiMode) {
            if (typeof anbToggleSelectionItem === 'function') anbToggleSelectionItem('entity', ent.id);
            else state.selection = { type: 'entity', ids: [ent.id] };
          } else if (!(typeof anbSelectionHas === 'function' ? anbSelectionHas('entity', ent.id) : state.selection.ids.includes(ent.id))) {
            state.selection = { type: 'entity', ids: [ent.id] };
          }

          renderAll();

          if (ent.locked || isLayerLocked(ent.layerId)) return;

          pushHistory();
          interaction.mode = 'drag-entities';
          interaction.startCanvas = pt;
          interaction.initialPositions = {};
          interaction.initialLinkWaypoints = {};
          state.selection.ids.forEach(id => {
            const item = state.entities.find(x => x.id === id);
            if (item && !item.locked && !isLayerLocked(item.layerId)) {
              interaction.initialPositions[id] = { x: item.x, y: item.y };
            }
          });
          // Chọn hỗn hợp: hộp văn bản đi kèm cũng di chuyển theo nhóm
          interaction.initialTextboxPositions = {};
          (typeof anbSelectionItems === 'function' ? anbSelectionItems() : []).forEach(it => {
            if (it.kind !== 'textbox') return;
            const t = state.textboxes.find(x => x.id === it.id);
            if (t && !t.locked && !isLayerLocked(t.layerId)) {
              interaction.initialTextboxPositions[it.id] = t.attachedLinkId
                ? { x: t.attachOffset?.x || 0, y: t.attachOffset?.y ?? -34 }
                : { x: t.x, y: t.y };
            }
          });
          // Ảnh chụp hộp bao ban đầu để hút căn chỉnh thông minh khi kéo nhóm
          interaction.smartBoxes = (typeof anbSelectionItems === 'function' && typeof anbItemBBox === 'function')
            ? anbSelectionItems().map(it => { const b = anbItemBBox(it); return b ? { kind: it.kind, id: it.id, cx: b.cx, cy: b.cy, w: b.w, h: b.h, x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 } : null; }).filter(Boolean)
            : [];
          interaction.smartMovingKeys = new Set(interaction.smartBoxes.map(b => b.kind + ':' + b.id));
          // A relationship whose BOTH endpoints are in the moving group belongs
          // to that group. Preserve its route by translating every absolute
          // waypoint with the entities; links without waypoints follow endpoints
          // automatically through getLinkFullPoints().
          const movingIds = new Set(Object.keys(interaction.initialPositions));
          state.links.forEach(link => {
            if (movingIds.has(link.source) && movingIds.has(link.target) &&
                Array.isArray(link.waypoints) && link.waypoints.length) {
              interaction.initialLinkWaypoints[link.id] = link.waypoints.map(wp => ({ x: wp.x, y: wp.y }));
            }
          });
          return;
        }

        if (hit.type === 'textbox') {
          const tb = state.textboxes.find(x => x.id === hit.id);
          if (!tb) return;
          if ((e.shiftKey || e.ctrlKey || e.metaKey || window.anbMultiMode) && typeof anbToggleSelectionItem === 'function') {
            anbToggleSelectionItem('textbox', tb.id);
          } else if (!(typeof anbSelectionHas === 'function' ? anbSelectionHas('textbox', tb.id) : state.selection.ids.includes(tb.id))) {
            state.selection = { type: 'textbox', ids: [tb.id] };
          }
          renderAll();
          if (tb.locked || isLayerLocked(tb.layerId)) return;

          pushHistory();
          interaction.mode = 'drag-textbox';
          interaction.targetId = tb.id;
          interaction.startCanvas = pt;
          interaction.initialPositions = tb.attachedLinkId
            ? { x: tb.attachOffset?.x || 0, y: tb.attachOffset?.y ?? -34 }
            : { x: tb.x, y: tb.y };
          // Kéo cả nhóm đang chọn (thực thể + hộp chữ khác)
          interaction.initialGroupPositions = {};
          (typeof anbSelectionItems === 'function' ? anbSelectionItems() : []).forEach(it => {
            if (it.id === tb.id) return;
            if (it.kind === 'entity') {
              const en = state.entities.find(x => x.id === it.id);
              if (en && !en.locked && !isLayerLocked(en.layerId)) interaction.initialGroupPositions['entity:' + it.id] = { x: en.x, y: en.y };
            } else if (it.kind === 'textbox') {
              const ot = state.textboxes.find(x => x.id === it.id);
              if (ot && !ot.locked && !isLayerLocked(ot.layerId)) interaction.initialGroupPositions['textbox:' + it.id] = ot.attachedLinkId ? { x: ot.attachOffset?.x || 0, y: ot.attachOffset?.y ?? -34 } : { x: ot.x, y: ot.y };
            }
          });
          interaction.smartBoxes = (typeof anbSelectionItems === 'function' && typeof anbItemBBox === 'function')
            ? anbSelectionItems().map(it => { const b = anbItemBBox(it); return b ? { kind: it.kind, id: it.id, cx: b.cx, cy: b.cy, w: b.w, h: b.h, x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 } : null; }).filter(Boolean)
            : [];
          interaction.smartMovingKeys = new Set(interaction.smartBoxes.map(b => b.kind + ':' + b.id));
          return;
        }

        // Empty canvas clicked in Select mode -> Start Marquee Selection Box
        const __addSel = (e.shiftKey || e.ctrlKey || e.metaKey || window.anbMultiMode) && state.selection.ids.length > 0;
        interaction.marqueeBase = __addSel ? [...state.selection.ids] : [];
        interaction.marqueeBaseItems = __addSel && typeof anbSelectionItems === 'function' ? anbSelectionItems() : [];
        if (!__addSel) state.selection = { type: null, ids: [] };
        interaction.mode = 'marquee';
        interaction.startCanvas = pt;
        interaction.marqueeRect = { x: pt.x, y: pt.y, width: 0, height: 0 };
        renderAll();
      });

      // Pointer Move
      window.addEventListener('pointermove', (e) => {
        const pt = clientToCanvas(e.clientX, e.clientY);

        if (state.linkDraft) {
          state.linkDraft.cursor = pt;
          renderOverlays();
        }
        if (interaction.freeformDraft) {
          const fd = interaction.freeformDraft;
          fd.cursor = pt;
          const first = fd.points[0];
          const thr = Math.max(10, 14 / (state.viewport.scale || 1));
          fd.canClose = !!(first && fd.points.length >= 3 && Math.hypot(pt.x - first.x, pt.y - first.y) <= thr);
          renderOverlays();
        }

        if (!interaction.mode) return;

        if (interaction.mode === 'pan') {
          state.viewport.x = interaction.initialPositions.x + (e.clientX - interaction.startScreen.x);
          state.viewport.y = interaction.initialPositions.y + (e.clientY - interaction.startScreen.y);
          updateViewportTransform();
          return;
        }

        if (interaction.mode === 'drag-entities') {
          const _rawDx = pt.x - interaction.startCanvas.x;
          const _rawDy = pt.y - interaction.startCanvas.y;
          const _adj = (interaction.smartBoxes && interaction.smartBoxes.length)
            ? anbSmartSnapAdjust(interaction.smartBoxes, interaction.smartMovingKeys || new Set(), _rawDx, _rawDy)
            : { dx: _rawDx, dy: _rawDy, snapped: false, guides: null };
          const dx = _adj.dx;
          const dy = _adj.dy;
          interaction.smartGuides = _adj.guides;
          Object.keys(interaction.initialPositions).forEach(id => {
            const ent = state.entities.find(x => x.id === id);
            if (ent) {
              ent.x = Math.round(interaction.initialPositions[id].x + dx);
              ent.y = Math.round(interaction.initialPositions[id].y + dy);
            }
          });
          Object.entries(interaction.initialTextboxPositions || {}).forEach(([id, p]) => {
            const t = state.textboxes.find(x => x.id === id);
            if (!t) return;
            if (t.attachedLinkId) t.attachOffset = { x: Math.round(p.x + dx), y: Math.round(p.y + dy) };
            else { t.x = Math.round(p.x + dx); t.y = Math.round(p.y + dy); }
          });
          // Hút vào lưới (nếu bật): dời cả nhóm cùng một khoảng để không méo khoảng cách giữa các đối tượng
          const __snap = (!_adj.snapped && typeof window.anbSnapDrag === 'function') ? window.anbSnapDrag(Object.keys(interaction.initialPositions)) : { x: 0, y: 0 };
          // Translate routed relationship lines together with a fully selected
          // group. This includes every bend/waypoint, not just the endpoints.
          Object.entries(interaction.initialLinkWaypoints || {}).forEach(([linkId, points]) => {
            const link = state.links.find(x => x.id === linkId);
            if (link) link.waypoints = points.map(wp => ({
              x: Math.round(wp.x + dx + __snap.x),
              y: Math.round(wp.y + dy + __snap.y)
            }));
          });
          renderLinks();
          renderEntities();
          renderTextboxes();
          try { renderOverlays(); } catch (_) {}
          return;
        }

        if (interaction.mode === 'drag-custom-vertex') {
          const ent = state.entities.find(x => x.id === interaction.targetId);
          if (ent && Array.isArray(ent.customPath) && ent.customPath[interaction.vertexIndex]) {
            const dx = pt.x - ent.x, dy = pt.y - ent.y;
            const rad = (Number(ent.rotation) || 0) * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
            const lx = dx * c + dy * s, ly = -dx * s + dy * c;
            let nx = lx / (ent.width || 74) + 0.5, ny = ly / (ent.height || 74) + 0.5;
            if (ent.flipX) nx = 1 - nx;
            if (ent.flipY) ny = 1 - ny;
            const clamp01 = (v) => Math.max(-0.25, Math.min(1.25, Math.round(v * 10000) / 10000));
            ent.customPath[interaction.vertexIndex] = { x: clamp01(nx), y: clamp01(ny) };
            renderEntities();
          }
          return;
        }

        if (interaction.mode === 'drag-waypoint') {
          const link = state.links.find(l => l.id === interaction.targetId);
          if (link && link.waypoints[interaction.waypointIndex]) {
            link.waypoints[interaction.waypointIndex] = {
              x: Math.round(pt.x),
              y: Math.round(pt.y)
            };
            renderLinks();
            renderTextboxes();
          }
          return;
        }

        if (interaction.mode === 'drag-link-label') {
          const link = state.links.find(l => l.id === interaction.targetId);
          if (link) {
            const dx = pt.x - interaction.startCanvas.x;
            const dy = pt.y - interaction.startCanvas.y;
            link.labelOffset = {
              x: Math.round(interaction.initialPositions.x + dx),
              y: Math.round(interaction.initialPositions.y + dy)
            };
            renderLinks();
          }
          return;
        }

        if (interaction.mode === 'drag-textbox') {
          const tb = state.textboxes.find(t => t.id === interaction.targetId);
          if (tb) {
            const _rawDx = pt.x - interaction.startCanvas.x;
            const _rawDy = pt.y - interaction.startCanvas.y;
            const _adj = (interaction.smartBoxes && interaction.smartBoxes.length)
              ? anbSmartSnapAdjust(interaction.smartBoxes, interaction.smartMovingKeys || new Set(), _rawDx, _rawDy)
              : { dx: _rawDx, dy: _rawDy, snapped: false, guides: null };
            const dx = _adj.dx;
            const dy = _adj.dy;
            interaction.smartGuides = _adj.guides;
            if (tb.attachedLinkId) {
              tb.attachOffset = {
                x: Math.round(interaction.initialPositions.x + dx),
                y: Math.round(interaction.initialPositions.y + dy)
              };
            } else {
              tb.x = Math.round(interaction.initialPositions.x + dx);
              tb.y = Math.round(interaction.initialPositions.y + dy);
            }
            Object.entries(interaction.initialGroupPositions || {}).forEach(([key, p]) => {
              const [kind, id] = key.split(/:(.*)/s).slice(0, 2);
              if (kind === 'entity') {
                const en = state.entities.find(x => x.id === id);
                if (en) { en.x = Math.round(p.x + dx); en.y = Math.round(p.y + dy); }
              } else {
                const ot = state.textboxes.find(x => x.id === id);
                if (!ot) return;
                if (ot.attachedLinkId) ot.attachOffset = { x: Math.round(p.x + dx), y: Math.round(p.y + dy) };
                else { ot.x = Math.round(p.x + dx); ot.y = Math.round(p.y + dy); }
              }
            });
            renderTextboxes();
            if (Object.keys(interaction.initialGroupPositions || {}).length) { renderEntities(); renderLinks(); }
            try { renderOverlays(); } catch (_) {}
          }
          return;
        }

        if (interaction.mode === 'resize') {
          const dx = pt.x - interaction.startCanvas.x;
          const dy = pt.y - interaction.startCanvas.y;
          // Đối tượng đã xoay: đổi delta sang hệ tạm cục bộ (xoay theo -góc) rồi mới tính kích thước.
          const toLocal = (deg) => {
            const r = (Number(deg) || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
            return { x: dx * c + dy * s, y: -dx * s + dy * c };
          };
          if (interaction.targetType === 'entity') {
            const ent = state.entities.find(x => x.id === interaction.targetId);
            if (ent) {
              const l = toLocal(ent.rotation);
              ent.width = Math.max(40, Math.round(interaction.initialPositions.width + l.x * 2));
              ent.height = Math.max(40, Math.round(interaction.initialPositions.height + l.y * 2));
              renderLinks();
              renderEntities();
            }
          } else {
            const tb = state.textboxes.find(x => x.id === interaction.targetId);
            if (tb) {
              const l = toLocal(tb.rotation);
              tb.width = Math.max(80, Math.round(interaction.initialPositions.width + l.x * 2));
              tb.height = Math.max(30, Math.round(interaction.initialPositions.height + l.y * 2));
              renderTextboxes();
            }
          }
          return;
        }

        if (interaction.mode === 'rotate') {
          if (interaction.targetType === 'entity') {
            const ent = state.entities.find(x => x.id === interaction.targetId);
            if (ent) {
              const angle = Math.round((Math.atan2(pt.y - ent.y, pt.x - ent.x) * 180) / Math.PI + 90);
              ent.rotation = (angle + 360) % 360;
              renderEntities();
            }
          } else if (interaction.targetType === 'link-label') {
            const lnk = state.links.find(x => x.id === interaction.targetId);
            if (lnk) {
              const pts = getLinkFullPoints(lnk);
              if (pts.length >= 2) {
                const mid = getPolylineMidpointAndAngle(pts);
                const lx = mid.x + (lnk.labelOffset?.x || 0);
                const ly = mid.y + (lnk.labelOffset?.y || 0);
                const angle = Math.round((Math.atan2(pt.y - ly, pt.x - lx) * 180) / Math.PI + 90);
                lnk.labelAngle = (angle + 360) % 360;
                renderLinks();
              }
            }
          } else {
            const tb = state.textboxes.find(x => x.id === interaction.targetId);
            if (tb) {
              let cx = tb.x, cy = tb.y;
              if (tb.attachedLinkId) {
                const lnk = state.links.find(l => l.id === tb.attachedLinkId);
                if (lnk) {
                  const pts = getLinkFullPoints(lnk);
                  if (pts.length >= 2) {
                    const mid = getPolylineMidpointAndAngle(pts);
                    cx = mid.x + (tb.attachOffset?.x || 0);
                    cy = mid.y + (tb.attachOffset?.y || 0);
                  }
                }
              }
              const angle = Math.round((Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90);
              tb.rotation = (angle + 360) % 360;
              renderTextboxes();
            }
          }
          return;
        }

        if (interaction.mode === 'marquee') {
          const x = Math.min(interaction.startCanvas.x, pt.x);
          const y = Math.min(interaction.startCanvas.y, pt.y);
          const width = Math.abs(pt.x - interaction.startCanvas.x);
          const height = Math.abs(pt.y - interaction.startCanvas.y);
          interaction.marqueeRect = { x, y, width, height };
          renderOverlays();
        }
      });

      // Pointer Up
      window.addEventListener('pointerup', () => {
        if (interaction.mode === 'pan') {
          svg.classList.remove('panning');
          scheduleAutosave();
        } else if (interaction.mode === 'marquee' && interaction.marqueeRect) {
          const r = interaction.marqueeRect;
          if (r.width > 6 && r.height > 6) {
            // Kéo khung chọn cả thực thể lẫn hộp văn bản (tâm đối tượng nằm trong khung)
            const inRect = (cx, cy) => cx >= r.x && cx <= r.x + r.width && cy >= r.y && cy <= r.y + r.height;
            const foundItems = [
              ...state.entities.filter(e => isLayerVisible(e.layerId) && inRect(e.x, e.y)).map(e => ({ kind: 'entity', id: e.id })),
              ...state.textboxes.filter(t => {
                if (!isLayerVisible(t.layerId)) return false;
                if (typeof anbItemBBox === 'function') { const b = anbItemBBox({ kind: 'textbox', id: t.id }); return b && inRect(b.cx, b.cy); }
                return inRect(t.x, t.y);
              }).map(t => ({ kind: 'textbox', id: t.id }))
            ];
            if (typeof anbSetSelectionItems === 'function') {
              const merged = [...(interaction.marqueeBaseItems || []), ...foundItems];
              if (merged.length) anbSetSelectionItems(merged);
            } else {
              let selectedIds = [...new Set([...(interaction.marqueeBase || []), ...foundItems.map(x => x.id)])];
              if (selectedIds.length > 0) {
                state.selection = { type: selectedIds.length > 1 ? 'multi' : 'entity', ids: selectedIds };
              }
            }
          }
          interaction.marqueeRect = null;
          renderAll();
        } else if (interaction.mode) {
          if (interaction.smartGuides) { interaction.smartGuides = null; try { renderOverlays(); } catch (_) {} }
          if (interaction.mode === 'drag-entities') {
            const movedIds = Object.keys(interaction.initialPositions || {});
            if (movedIds.length) {
              const movedLinks = Object.keys(interaction.initialLinkWaypoints || {}).length;
              addSessionAudit('Di chuyển nhóm thực thể', `${movedIds.length} thực thể; ${movedLinks} đường quan hệ có điểm uốn được di chuyển cùng`);
            }
          }
          if (interaction.mode === 'rotate') renderQuickActionBar();
          scheduleAutosave();
        }
        interaction.mode = null;
        interaction.initialLinkWaypoints = {};
      });

      const resetStuckInteraction = () => {
        if (!interaction.mode && !interaction.marqueeRect) return;
        svg.classList.remove('panning');
        interaction.mode = null;
        interaction.marqueeRect = null;
        interaction.initialLinkWaypoints = {};
        renderOverlays();
      };
      window.addEventListener('pointercancel', resetStuckInteraction);
      window.addEventListener('blur', resetStuckInteraction);

      // Mouse Wheel Zoom
      svg.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        const rect = svg.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        const newScale = Math.max(0.2, Math.min(3.5, state.viewport.scale * factor));
        state.viewport.x = mx - (mx - state.viewport.x) * (newScale / state.viewport.scale);
        state.viewport.y = my - (my - state.viewport.y) * (newScale / state.viewport.scale);
        state.viewport.scale = newScale;
        updateViewportTransform();
        scheduleAutosave();
      }, { passive: false });
    }

    function detectHitTarget(domEl) {
      let el = domEl;
      while (el && el.id !== 'diagram-svg') {
        if (el.dataset) {
          if (el.dataset.vertexIndex !== undefined) {
            return { type: 'custom-vertex', id: el.dataset.entityId, vertexIndex: parseInt(el.dataset.vertexIndex, 10) };
          }
          if (el.dataset.segmentIndex !== undefined) {
            return { type: 'custom-segment', id: el.dataset.entityId, segmentIndex: parseInt(el.dataset.segmentIndex, 10) };
          }
          if (el.dataset.waypointIndex !== undefined) {
            return {
              type: 'waypoint',
              linkId: el.dataset.linkId,
              waypointIndex: parseInt(el.dataset.waypointIndex, 10)
            };
          }
          if (el.dataset.resizeId) {
            return { type: 'resize', id: el.dataset.resizeId, targetType: el.dataset.targetType };
          }
          if (el.dataset.rotateId) {
            return { type: 'rotate', id: el.dataset.rotateId, targetType: el.dataset.targetType };
          }
          if (el.dataset.linkLabelId) {
            return { type: 'link-label', id: el.dataset.linkLabelId };
          }
          if (el.dataset.linkId) {
            return { type: 'link', id: el.dataset.linkId };
          }
          if (el.dataset.entityId) {
            return { type: 'entity', id: el.dataset.entityId };
          }
          if (el.dataset.textboxId) {
            return { type: 'textbox', id: el.dataset.textboxId };
          }
        }
        el = el.parentNode;
      }
      return { type: 'canvas' };
    }

    function setupKeyboardEvents() {
      window.addEventListener('keydown', (e) => {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        // Escape must cancel canvas placement/edit modes even when focus remains on a toolbar control.
        if (e.key === 'Escape' && (state.tool === 'place-favorite' || state.activeFavoritePlacement || state.tool !== 'select' || state.linkDraft || interaction.freeformDraft)) {
          e.preventDefault(); e.stopPropagation();
          if (interaction.freeformDraft) { interaction.freeformDraft = null; try { renderOverlays(); } catch (_) {} }
          if (state.activeFavoritePlacement || state.tool === 'place-favorite') cancelFavoritePlacement();
          if (state.tool !== 'select') setTool('select');
          if (state.linkDraft) finishOrCancelLinkDrawing(true);
          return;
        }
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) && e.key !== 'Escape') return;
        if (e.key === 'Enter' && state.tool === 'freeform' && interaction.freeformDraft && interaction.freeformDraft.points.length >= 3) {
          e.preventDefault();
          const pts = interaction.freeformDraft.points;
          const editId = interaction.freeformDraft.editId || null;
          interaction.freeformDraft = null;
          if (typeof finishFreeformShape === 'function') finishFreeformShape(pts, editId);
          setTool('select');
          try { renderOverlays(); } catch (_) {}
          return;
        }

        const anyModalOpen = ['diagram-settings-panel', 'edit-modal', 'library-modal', 'evidence-modal', 'analysis-modal']
          .some(mid => {
            const mEl = document.getElementById(mid);
            return mEl && !mEl.classList.contains('hidden');
          });

        if (e.key === 'Escape') {
          e.preventDefault();
          if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
            document.activeElement.blur();
          }
          closeAllMenus();
          closeSymbolLibrary();
          if (typeof closeShapePicker === 'function') closeShapePicker();
          ['diagram-settings-panel', 'layers-panel', 'palette-panel', 'mermaid-drawer', 'edit-modal', 'library-modal', 'evidence-modal', 'analysis-modal', 'help-dialog'].forEach(mid => {
            const mEl = document.getElementById(mid);
            if (mEl && !mEl.classList.contains('hidden')) mEl.classList.add('hidden');
          });
          if (state.activeFavoritePlacement || state.tool === 'place-favorite') cancelFavoritePlacement();
          if (state.tool !== 'select') setTool('select');
          if (state.linkDraft) finishOrCancelLinkDrawing(true);
          return;
        }
        if (anyModalOpen) return;

        const hasModifier = e.ctrlKey || e.metaKey || e.altKey;
        if (e.code === 'Space' && !hasModifier) {
          interaction.spacePressed = true;
          document.getElementById('diagram-svg').classList.add('mode-pan');
        } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          redo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
          e.preventDefault();
          redo();
        } else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
          e.preventDefault();
          if (typeof fitToSelection === 'function') fitToSelection();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
          e.preventDefault();
          if (typeof openEntityFinder === 'function') openEntityFinder();
        } else if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'c' && !e.shiftKey) {
          e.preventDefault();
          if (typeof copySelectedFormat === 'function') copySelectedFormat();
        } else if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'v' && !e.shiftKey) {
          e.preventDefault();
          if (typeof pasteSelectedFormat === 'function') pasteSelectedFormat();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
          if (state.selection.type === 'entity' && state.selection.ids[0]) {
            e.preventDefault();
            duplicateEntity(state.selection.ids[0]);
          }
        } else if ((e.key === 'Delete' || e.key === 'Backspace') && !hasModifier) {
          deleteSelected();
        } else if (!hasModifier && e.key.toLowerCase() === 'v') {
          setTool('select');
        } else if (!hasModifier && e.key.toLowerCase() === 'h') {
          setTool('pan');
        } else if (!hasModifier && e.key.toLowerCase() === 'l') {
          setTool('link');
        } else if (!hasModifier && e.key.toLowerCase() === 'w') {
          setTool('waypoint');
        } else if (!hasModifier && e.key.toLowerCase() === 'e') {
          setTool('add-entity');
        } else if (!hasModifier && e.key.toLowerCase() === 't') {
          setTool('add-text');
        } else if (!hasModifier && e.key.toLowerCase() === 'f') {
          setTool('freeform');
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'Space') {
          interaction.spacePressed = false;
          if (state.tool !== 'pan') {
            document.getElementById('diagram-svg').classList.remove('mode-pan');
          }
        }
      });
    }

    /*************************************************************************
     * FLOATING SHORTCUT / CONTEXT MENU (Right-Click & Double-Click)
     *************************************************************************/
    /* ===== END MODULE: tools ===== */

    /* ===== MODULE: tools ===== */
    function setTool(toolName) {
      if (toolName !== 'place-favorite' && state.activeFavoritePlacement) { state.activeFavoritePlacement = null; document.getElementById('favorite-placement-banner')?.classList.add('hidden'); document.getElementById('favorite-placement-banner')?.classList.remove('flex'); }
      state.tool = toolName;
      if (toolName !== 'link') {
        finishOrCancelLinkDrawing(true);
      }
      if (toolName !== 'freeform' && interaction.freeformDraft) {
        interaction.freeformDraft = null;
        try { renderOverlays(); } catch (_) {}
      }
      document.querySelectorAll('.tool-btn').forEach(btn => {
        const active = btn.dataset.tool === toolName;
        btn.classList.toggle('bg-blue-600', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('shadow-sm', active);
      });
      const svg = document.getElementById('diagram-svg');
      svg.classList.remove('mode-pan', 'mode-link', 'mode-add-entity', 'mode-add-text', 'mode-waypoint');
      if (toolName === 'pan') svg.classList.add('mode-pan');
      if (toolName === 'link') svg.classList.add('mode-link');
      if (toolName === 'add-entity') svg.classList.add('mode-add-entity');
      if (toolName === 'add-text') svg.classList.add('mode-add-text');
      if (toolName === 'waypoint') svg.classList.add('mode-waypoint');
    }

    function finishOrCancelLinkDrawing(cancel) {
      if (cancel) {
        state.linkDraft = null;
        document.getElementById('link-drawing-banner').classList.add('hidden');
        renderOverlays();
      }
    }

    function startLinkFromEntity(entityId) {
      closeAllMenus();
      const ent = state.entities.find(e => e.id === entityId);
      if (!ent) return;
      setTool('link');
      state.linkDraft = {
        sourceId: entityId,
        waypoints: [],
        cursor: { x: ent.x + 60, y: ent.y }
      };
      document.getElementById('link-drawing-banner').classList.remove('hidden');
      renderOverlays();
    }

    function getEntityPresetConfig(presetType) {
      const map = {
        person_male: { name: 'Đối tượng Nam', subtitle: 'CCCD / Năm sinh', icon: '👨', strokeColor: '#2563eb' },
        person_female: { name: 'Đối tượng Nữ', subtitle: 'CCCD / Vai trò', icon: '👩', strokeColor: '#2563eb' },
        person_anon: { name: 'Nhân vật Ẩn danh', subtitle: '', icon: '👤', strokeColor: '#d97706' },
        phone: { name: '09xx.xxx.xxx', subtitle: 'Nhà mạng', icon: '📱', strokeColor: '#059669' },
        vehicle: { name: 'Biển kiểm soát', subtitle: 'Loại xe / Màu sơn', icon: '🚗', strokeColor: '#d97706' },
        location: { name: 'Địa điểm nghi vấn', subtitle: 'Phường/Xã, Tỉnh/TP', icon: '📍', strokeColor: '#dc2626' },
        org: { name: 'Công ty / Tổ chức', subtitle: 'MST / Người đại diện', icon: '🏢', strokeColor: '#7c3aed' },
        bank: { name: 'STK Ngân hàng', subtitle: 'Chủ tài khoản', icon: '💳', strokeColor: '#0284c7' }
      };
      return map[presetType] || map.person_anon;
    }

    function spawnEntityAt(x, y, presetType) {
      closeAllMenus();
      pushHistory();
      const cfg = getEntityPresetConfig(presetType);
      const newEnt = {
        id: 'e_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: cfg.name,
        subtitle: cfg.subtitle,
        type: presetType,
        shape: 'circle',
        icon: cfg.icon,
        imageUrl: '',
        x: Math.round(x),
        y: Math.round(y),
        width: 74,
        height: 74,
        rotation: 0,
        borderWidth: 3.5,
        strokeColor: cfg.strokeColor,
        fillColor: '#ffffff',
        labelBorderColor: '#cbd5e1',
        textColor: '#0f172a',
        confirmed: true, verificationStatus: 'confirmed', aliases: [], identifiers: [], attributes: {}, evidenceIds: [],
        locked: false,
        layerId: state.activeLayerId
      };
      state.entities.push(newEnt);
      state.selection = { type: 'entity', ids: [newEnt.id] };
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function quickSpawnEntity(presetType) {
      const container = document.getElementById('canvas-container');
      const rect = container.getBoundingClientRect();
      const center = clientToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2);
      const jitterX = (Math.random() - 0.5) * 90;
      const jitterY = (Math.random() - 0.5) * 90;
      spawnEntityAt(center.x + jitterX, center.y + jitterY, presetType);
    }

    function spawnTextboxAt(x, y, attachedLinkId = null) {
      closeAllMenus();
      pushHistory();
      const newTb = {
        id: 'tb_' + Date.now(),
        text: window.translateAppText ? window.translateAppText('Ghi chú phân tích') : 'Ghi chú phân tích',
        x: Math.round(x),
        y: Math.round(y),
        width: 165,
        height: 44,
        rotation: 0,
        borderWidth: 1.4,
        bgColor: '#ffffff',
        borderColor: '#3b82f6',
        textColor: '#0f172a',
        fontFamily: 'Inter, Arial, sans-serif',
        fontSize: 14,
        bold: false,
        italic: false,
        underline: false,
        fontWeight: '400',
        fontStyle: 'normal',
        textDecoration: 'none',
        wrap: true,
        wrapText: true,
        textAlign: 'left',
        align: 'left',
        lineHeight: 1.35,
        confirmed: true,
        attachedLinkId,
        attachOffset: { x: 0, y: -36 },
        locked: false,
        layerId: state.activeLayerId
      };
      state.textboxes.push(newTb);
      state.selection = { type: 'textbox', ids: [newTb.id] };
      renderAll();
      scheduleAutosave();
    }

    function quickSpawnTextbox() {
      const container = document.getElementById('canvas-container');
      const rect = container.getBoundingClientRect();
      const center = clientToCanvas(rect.left + rect.width / 2, rect.top + rect.height / 2);
      spawnTextboxAt(center.x, center.y);
    }

    function attachTextboxToLink(linkId) {
      closeAllMenus();
      spawnTextboxAt(0, 0, linkId);
      showToast('Đã gắn hộp văn bản theo đường liên kết');
    }

    function toggleConfirm(type, id) {
      closeAllMenus();
      pushHistory();
      if (type === 'entity') {
        const e = state.entities.find(x => x.id === id);
        if (e) { e.confirmed = !e.confirmed; e.verificationStatus = e.confirmed ? 'confirmed' : 'unverified'; }
      } else if (type === 'link') {
        const l = state.links.find(x => x.id === id);
        if (l) { l.confirmed = !l.confirmed; l.verificationStatus = l.confirmed ? 'confirmed' : 'unverified'; }
      } else if (type === 'textbox') {
        const t = state.textboxes.find(x => x.id === id);
        if (t) t.confirmed = !t.confirmed;
      }
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function batchSetConfirm(confirmedVal) {
      pushHistory();
      state.selection.ids.forEach(id => {
        const e = state.entities.find(x => x.id === id);
        if (e) { e.confirmed = confirmedVal; e.verificationStatus = confirmedVal ? 'confirmed' : 'unverified'; }
      });
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function normalizeNationalityCode(value) {
      const raw = String(value || '').trim();
      if (/^[a-z]{2}$/i.test(raw)) return raw.toUpperCase();
      const key = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').trim();
      const names = {
        'viet nam':'VN','vietnam':'VN','lao':'LA','laos':'LA','thai lan':'TH','thailand':'TH',
        'campuchia':'KH','cambodia':'KH','trung quoc':'CN','china':'CN','nhat ban':'JP','japan':'JP',
        'han quoc':'KR','south korea':'KR','hoa ky':'US','united states':'US','my':'US',
        'vuong quoc anh':'GB','united kingdom':'GB','anh':'GB','phap':'FR','france':'FR',
        'duc':'DE','germany':'DE','nga':'RU','russia':'RU','an do':'IN','india':'IN',
        'indonesia':'ID','malaysia':'MY','singapore':'SG','philippines':'PH','uc':'AU','australia':'AU',
        'canada':'CA','brazil':'BR','ha lan':'NL','netherlands':'NL','y':'IT','italy':'IT',
        'tay ban nha':'ES','spain':'ES','ukraine':'UA','dai loan':'TW','taiwan':'TW','myanmar':'MM',
        'bangladesh':'BD','nepal':'NP','pakistan':'PK','tho nhi ky':'TR','turkiye':'TR'
      };
      return names[key] || '';
    }

    function setLinkColor(linkId, color) {
      const link = state.links.find(l => l.id === linkId);
      if (!link || !/^#[0-9a-f]{6}$/i.test(String(color))) return;
      pushHistory();
      link.color = color;
      renderAll();
      scheduleAutosave();
    }

    function setLinkWidth(linkId, width) {
      const link = state.links.find(l => l.id === linkId);
      const n = Number(width);
      if (!link || !Number.isFinite(n)) return;
      const clamped = Math.max(0.5, Math.min(100, n));
      pushHistory();
      link.width = clamped;
      renderAll();
      scheduleAutosave();
    }

    function setEntityBorderWidth(entityId, width) {
      const ent = state.entities.find(e => e.id === entityId);
      const n = Number(width);
      if (!ent || !Number.isFinite(n)) return;
      const clamped = Math.max(0, Math.min(50, n));
      pushHistory();
      ent.borderWidth = clamped;
      if (clamped > 0 && (ent.strokeColor === 'transparent' || ent.strokeColor === 'none')) {
        ent.strokeColor = '#2563eb';
      }
      renderAll();
      scheduleAutosave();
    }

    function batchSetBorderWidth(width) {
      const n = Number(width);
      if (!Number.isFinite(n) || !state.selection.ids.length) return;
      const clamped = Math.max(0, Math.min(50, n));
      pushHistory();
      state.selection.ids.forEach(id => {
        const ent = state.entities.find(e => e.id === id);
        if (ent && !ent.locked && !isLayerLocked(ent.layerId)) {
          ent.borderWidth = clamped;
          if (clamped > 0 && (ent.strokeColor === 'transparent' || ent.strokeColor === 'none')) {
            ent.strokeColor = '#2563eb';
          }
        }
      });
      renderAll();
      scheduleAutosave();
    }

    function setTextboxBorderWidth(tbId, width) {
      const tb = state.textboxes.find(t => t.id === tbId);
      const n = Number(width);
      if (!tb || !Number.isFinite(n)) return;
      const clamped = Math.max(0, Math.min(50, n));
      pushHistory();
      tb.borderWidth = clamped;
      if (clamped > 0 && (tb.borderColor === 'transparent' || tb.borderColor === 'none')) {
        tb.borderColor = '#3b82f6';
      }
      renderAll();
      scheduleAutosave();
    }

    let _rotateHoldTimer = null;
    let _rotateHoldInterval = null;
    let _rotateHoldMoved = false;

    function normalizeAngle(deg) {
      return ((Math.round(Number(deg) || 0) % 360) + 360) % 360;
    }

    function applyRotationDelta(type, ids, deltaDeg) {
      const idList = Array.isArray(ids) ? ids : [ids];
      if (type === 'entity' || type === 'multi') {
        idList.forEach(id => {
          const e = state.entities.find(x => x.id === id);
          if (e && !e.locked && !isLayerLocked(e.layerId)) {
            e.rotation = normalizeAngle((e.rotation || 0) + deltaDeg);
          }
        });
        renderEntities();
      } else if (type === 'textbox') {
        const tb = state.textboxes.find(x => x.id === idList[0]);
        if (tb && !tb.locked && !isLayerLocked(tb.layerId)) {
          tb.rotation = normalizeAngle((tb.rotation || 0) + deltaDeg);
          renderTextboxes();
        }
      } else if (type === 'link') {
        const l = state.links.find(x => x.id === idList[0]);
        if (l) {
          l.labelAngle = normalizeAngle((l.labelAngle || 0) + deltaDeg);
          renderLinks();
        }
      }
    }

    function stopContinuousRotate(commit, type, ids, dir) {
      if (_rotateHoldTimer) { clearTimeout(_rotateHoldTimer); _rotateHoldTimer = null; }
      if (_rotateHoldInterval) { clearInterval(_rotateHoldInterval); _rotateHoldInterval = null; }
      if (!commit) return;
      if (!_rotateHoldMoved) {
        pushHistory();
        applyRotationDelta(type, ids, dir * 90);
      }
      renderAll();
      scheduleAutosave();
    }

    function startContinuousRotate(ev, type, ids, dir) {
      if (ev && ev.button !== undefined && ev.button !== 0) return;
      if (ev && ev.preventDefault) ev.preventDefault();
      stopContinuousRotate(false);
      const targetIds = Array.isArray(ids) ? [...ids] : [ids];
      _rotateHoldMoved = false;
      _rotateHoldTimer = setTimeout(() => {
        _rotateHoldMoved = true;
        pushHistory();
        _rotateHoldInterval = setInterval(() => {
          applyRotationDelta(type, targetIds, dir * 2);
        }, 25);
      }, 220);

      let finished = false;
      const endHandler = () => {
        if (finished) return;
        finished = true;
        window.removeEventListener('pointerup', endHandler);
        window.removeEventListener('pointercancel', endHandler);
        window.removeEventListener('blur', endHandler);
        stopContinuousRotate(true, type, targetIds, dir);
      };
      window.addEventListener('pointerup', endHandler);
      window.addEventListener('pointercancel', endHandler);
      window.addEventListener('blur', endHandler);
    }

    // Lật ngang/dọc đối tượng (theo trục màn hình).
    // Chọn 1 hay nhiều đối tượng đều lật tại chỗ từng hình quanh tâm riêng (giữ nguyên x, y).
    function flipSelection(type, ids, axis) {
      const idList = Array.isArray(ids) ? ids : [ids];
      const ents = idList.map(id => state.entities.find(x => x.id === id))
        .filter(e => e && !e.locked && !isLayerLocked(e.layerId));
      if (!ents.length) return;
      pushHistory();
      const flipKey = axis === 'y' ? 'flipY' : 'flipX';
      ents.forEach(e => {
        e[flipKey] = !e[flipKey];
        // Lật theo trục màn hình => góc xoay đổi dấu để hình trông đúng như ảnh phản chiếu
        e.rotation = normalizeAngle(-(e.rotation || 0));
      });
      renderAll();
      scheduleAutosave();
    }

    function resetRotation(type, ids) {
      const idList = Array.isArray(ids) ? ids : [ids];
      pushHistory();
      if (type === 'entity' || type === 'multi') {
        idList.forEach(id => {
          const e = state.entities.find(x => x.id === id);
          if (e && !e.locked && !isLayerLocked(e.layerId)) e.rotation = 0;
        });
      } else if (type === 'textbox') {
        const tb = state.textboxes.find(x => x.id === idList[0]);
        if (tb && !tb.locked && !isLayerLocked(tb.layerId)) tb.rotation = 0;
      } else if (type === 'link') {
        const l = state.links.find(x => x.id === idList[0]);
        if (l) l.labelAngle = 0;
      }
      renderAll();
      scheduleAutosave();
    }

    function setLinkArrow(linkId, arrowMode) {
      closeAllMenus();
      pushHistory();
      const l = state.links.find(x => x.id === linkId);
      if (l) {
        l.arrowMode = arrowMode;
        renderAll();
        syncCanvasToMermaid();
        scheduleAutosave();
      }
    }

    function reverseLinkDirection(linkId) {
      closeAllMenus();
      pushHistory();
      const l = state.links.find(x => x.id === linkId);
      if (l) {
        const tmp = l.source;
        l.source = l.target;
        l.target = tmp;
        if (Array.isArray(l.waypoints)) l.waypoints.reverse();
        renderAll();
        syncCanvasToMermaid();
        scheduleAutosave();
        showToast('Đã đảo chiều mũi tên liên kết');
      }
    }

    function toggleLinkCurved(linkId) {
      closeAllMenus();
      const l = state.links.find(x => x.id === linkId);
      if (!l) return;
      pushHistory();
      const cur = (typeof linkRouteOf === 'function') ? linkRouteOf(l) : (l.curved === false ? 'straight' : 'curve');
      const next = cur === 'curve' ? 'straight' : (cur === 'straight' ? 'elbow' : 'curve');
      l.route = next;
      l.curved = next === 'curve';
      renderAll();
      scheduleAutosave();
      const names = { curve: '〰️ Uốn mềm', straight: '📐 Gấp khúc', elbow: '⌐ Góc vuông' };
      showToast(`Kiểu đường liên kết: ${names[next]}. Nhấp lại để đổi tiếp.`);
    }

    function alignLinkLabel(linkId) {
      closeAllMenus();
      pushHistory();
      const l = state.links.find(x => x.id === linkId);
      if (l) {
        const pts = getLinkFullPoints(l);
        const disp = (typeof linkRouteOf === 'function' && linkRouteOf(l) === 'elbow' && typeof getElbowPoints === 'function') ? getElbowPoints(pts) : pts;
        const mid = getPolylineMidpointAndAngle(disp);
        l.labelAngle = Math.round(mid.angle);
        renderAll();
        scheduleAutosave();
        showToast(`Đã xoay nhãn theo góc dây (${l.labelAngle}°)`);
      }
    }

    // Hộp chữ gắn theo đường liên kết hoạt động như một nhãn thật: căn góc theo dây + đặt lại về đường
    function alignAttachedTextboxLabel(tbId) {
      const tb = state.textboxes.find(x => x.id === tbId);
      if (!tb || !tb.attachedLinkId) return showToast('Hộp chữ chưa gắn theo đường liên kết nào.');
      const link = state.links.find(l => l.id === tb.attachedLinkId);
      if (!link) return showToast('Đường liên kết được gắn đã không còn tồn tại.');
      closeAllMenus();
      pushHistory();
      const pts = getLinkFullPoints(link);
      const disp = (typeof linkRouteOf === 'function' && linkRouteOf(link) === 'elbow' && typeof getElbowPoints === 'function') ? getElbowPoints(pts) : pts;
      const mid = getPolylineMidpointAndAngle(disp);
      tb.rotation = (typeof normalizeAngle === 'function') ? normalizeAngle(Math.round(mid.angle)) : Math.round(mid.angle);
      renderAll();
      scheduleAutosave();
      showToast(`Đã xoay hộp chữ theo góc dây (${tb.rotation}°)`);
    }
    function resetAttachedTextboxLabel(tbId) {
      const tb = state.textboxes.find(x => x.id === tbId);
      if (!tb || !tb.attachedLinkId) return showToast('Hộp chữ chưa gắn theo đường liên kết nào.');
      closeAllMenus();
      pushHistory();
      tb.attachOffset = { x: 0, y: -34 };
      renderAll();
      scheduleAutosave();
      showToast('Đã đặt hộp chữ về đường liên kết.');
    }

    function addLinkWaypointAtMidpoint(id) {
      const link = state.links.find(l => l.id === id); if (!link) return;
      pushHistory();
      if (!Array.isArray(link.waypoints)) link.waypoints = [];
      const pts = getLinkFullPoints(link);
      if (pts.length < 2) return;
      const mid = getPolylineMidpointAndAngle(pts);
      const insertIdx = findBestWaypointInsertIndex(pts, mid);
      link.waypoints.splice(insertIdx, 0, {x:Math.round(mid.x), y:Math.round(mid.y)});
      state.selection = {type:'link', ids:[id]}; renderAll(); scheduleAutosave();
      showToast('Đã thêm điểm uốn tại trung điểm; kéo để điều chỉnh vị trí.');
    }

    function addLinkWaypointAtPoint(id, point) {
      const link = state.links.find(l => l.id === id);
      if (!link || !point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
      pushHistory();
      if (!Array.isArray(link.waypoints)) link.waypoints = [];
      const pts = getLinkFullPoints(link);
      if (pts.length < 2) return;
      const insertIdx = findBestWaypointInsertIndex(pts, point);
      link.waypoints.splice(insertIdx, 0, { x: Math.round(point.x), y: Math.round(point.y) });
      state.selection = { type: 'link', ids: [id] };
      renderAll();
      scheduleAutosave();
      showToast('Đã đặt điểm uốn tại vị trí vừa nhấp. Tiếp tục nhấp dây để thêm điểm khác; Esc để thoát.');
    }

    function clearLinkWaypoints(linkId) {
      closeAllMenus();
      pushHistory();
      const l = state.links.find(x => x.id === linkId);
      if (l) {
        l.waypoints = [];
        renderAll();
        scheduleAutosave();
      }
    }

    function cycleEntityShape(entityId) {
      closeAllMenus();
      pushHistory();
      const shapes = ['circle','rect','roundRect','oval','triangle','diamond','hexagon','parallelogram','trapezoid','document','cylinder','cloud','callout','process','rightArrow','leftArrow','doubleArrow','manualInput','concentricCircles','nestedCircles','concentricTriangles','concentricSquares','concentricRects','arcArrow','semiArcArrow'];
      const e = state.entities.find(x => x.id === entityId);
      if (e) {
        const idx = shapes.indexOf(e.shape || 'circle');
        e.shape = shapes[(idx + 1) % shapes.length];
        renderAll();
        scheduleAutosave();
      }
    }

    function duplicateEntity(entityId) {
      closeAllMenus();
      const orig = state.entities.find(x => x.id === entityId);
      if (!orig) return;
      pushHistory();
      const copy = JSON.parse(JSON.stringify(orig));
      copy.id = 'e_' + Date.now();
      copy.x += 55;
      copy.y += 55;
      copy.name += ' (Bản sao)';
      state.entities.push(copy);
      state.selection = { type: 'entity', ids: [copy.id] };
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function bringToFront(type, id) {
      closeAllMenus();
      if (type === 'entity') {
        const idx = state.entities.findIndex(x => x.id === id);
        if (idx > -1) {
          const [item] = state.entities.splice(idx, 1);
          state.entities.push(item);
          renderEntities();
        }
      }
    }

    function resetLinkLabelOffsets(linkId) {
      closeAllMenus();
      const targets = linkId ? state.links.filter(l => l.id === linkId) : state.links;
      const attachedTbs = (state.textboxes || []).filter(t => t.attachedLinkId && (!linkId || t.attachedLinkId === linkId));
      if (!targets.length && !attachedTbs.length) return;
      pushHistory();
      targets.forEach(l => { l.labelOffset = { x: 0, y: 0 }; });
      attachedTbs.forEach(t => { t.attachOffset = { x: 0, y: -34 }; });
      renderAll();
      scheduleAutosave();
      showToast(linkId ? 'Đã đặt nhãn về đường liên kết.' : 'Đã đặt lại toàn bộ nhãn liên kết về đường dây.');
    }

    function toggleLock(type, id) {
      closeAllMenus();
      pushHistory();
      if (type === 'entity') {
        const e = state.entities.find(x => x.id === id);
        if (e) e.locked = !e.locked;
      } else if (type === 'textbox') {
        const t = state.textboxes.find(x => x.id === id);
        if (t) t.locked = !t.locked;
      }
      renderAll();
      scheduleAutosave();
    }

    function batchToggleLock() {
      pushHistory();
      state.selection.ids.forEach(id => {
        const e = state.entities.find(x => x.id === id);
        if (e) e.locked = !e.locked;
      });
      renderAll();
      scheduleAutosave();
    }

    function deleteSelected() {
      closeAllMenus();
      const sel = state.selection;
      if (!sel.type || sel.ids.length === 0) return;
      pushHistory();

      const removedEntityIds = new Set();
      const removedLinkIds = new Set();

      if (sel.type === 'mixed') {
        const items = (typeof anbSelectionItems === 'function' ? anbSelectionItems() : []);
        const entSet = new Set(items.filter(x => x.kind === 'entity').map(x => x.id));
        const tbSet = new Set(items.filter(x => x.kind === 'textbox').map(x => x.id));
        const lnkSet = new Set(items.filter(x => x.kind === 'link').map(x => x.id));
        entSet.forEach(id => removedEntityIds.add(id));
        lnkSet.forEach(id => removedLinkIds.add(id));
        state.links.forEach(l => { if (entSet.has(l.source) || entSet.has(l.target) || lnkSet.has(l.id)) removedLinkIds.add(l.id); });
        state.entities = state.entities.filter(e => !entSet.has(e.id));
        state.links = state.links.filter(l => !entSet.has(l.source) && !entSet.has(l.target) && !lnkSet.has(l.id));
        state.textboxes = state.textboxes.filter(t => !tbSet.has(t.id));
      } else if (sel.type === 'entity' || sel.type === 'multi') {
        const idSet = new Set(sel.ids);
        state.entities.forEach(e => { if (idSet.has(e.id)) removedEntityIds.add(e.id); });
        state.links.forEach(l => {
          if (idSet.has(l.source) || idSet.has(l.target)) removedLinkIds.add(l.id);
        });
        state.entities = state.entities.filter(e => !idSet.has(e.id));
        state.links = state.links.filter(l => !idSet.has(l.source) && !idSet.has(l.target));
      } else if (sel.type === 'link') {
        const idSet = new Set(sel.ids);
        state.links.forEach(l => { if (idSet.has(l.id)) removedLinkIds.add(l.id); });
        state.links = state.links.filter(l => !idSet.has(l.id));
      } else if (sel.type === 'textbox') {
        const idSet = new Set(sel.ids);
        state.textboxes = state.textboxes.filter(t => !idSet.has(t.id));
      }

      if (removedLinkIds.size) {
        state.textboxes.forEach(tb => {
          if (removedLinkIds.has(tb.attachedLinkId)) tb.attachedLinkId = null;
        });
      }

      if (removedEntityIds.size || removedLinkIds.size) {
        const removedEvidenceIds = new Set();
        state.evidence = (state.evidence || []).filter(ev => {
          const orphaned =
            (ev.targetType === 'entity' && removedEntityIds.has(ev.targetId)) ||
            (ev.targetType === 'link' && removedLinkIds.has(ev.targetId));
          if (orphaned) removedEvidenceIds.add(ev.id);
          return !orphaned;
        });
        if (removedEvidenceIds.size) {
          (state.hypotheses || []).forEach(h => {
            h.evidenceLinks = (h.evidenceLinks || []).filter(x => !removedEvidenceIds.has(x.evidenceId));
          });
          const usedSourceIds = new Set(state.evidence.map(ev => ev.sourceId));
          state.sources = (state.sources || []).filter(src => usedSourceIds.has(src.id));
        }
      }

      state.selection = { type: null, ids: [] };
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
      showToast('Đã xóa đối tượng');
    }

    /*************************************************************************
     * COMPREHENSIVE EDIT MODAL (Entity, Link, Textbox)
     *************************************************************************/
    /* ===== END MODULE: tools ===== */
