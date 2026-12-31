// ============================================================================
// js/layers-mermaid.js — Quản lý lớp (Layers), bảng màu & đồng bộ 2 chiều Mermaid.js
// ============================================================================

    /*************************************************************************
     * LAYERS & COLOR PALETTES
     *************************************************************************/
    function renderLayersList() {
      const list = document.getElementById('layers-list');
      if (!list) return;
      list.innerHTML = state.layers.map(layer => {
        const isActive = layer.id === state.activeLayerId;
        return `
          <div class="flex items-center justify-between p-1.5 rounded-lg border ${isActive ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-900/20' : ''}" style="border-color: ${isActive ? '#3b82f6' : 'var(--panel-border)'}">
            <button onclick="setActiveLayer(decodeURIComponent('${encodeURIComponent(layer.id)}'))" class="flex-1 text-left truncate font-medium pr-1">${escapeHTML(layer.name)}</button>
            <div class="flex items-center gap-1">
              <button onclick="toggleLayerProp(decodeURIComponent('${encodeURIComponent(layer.id)}'), 'visible')" title="Ẩn/Hiện lớp" class="px-1.5 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700">${layer.visible ? '👁️' : '🚫'}</button>
              <button onclick="toggleLayerProp(decodeURIComponent('${encodeURIComponent(layer.id)}'), 'locked')" title="Khóa/Mở lớp" class="px-1.5 py-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700">${layer.locked ? '🔒' : '🔓'}</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function setActiveLayer(layerId) {
      if (!state.layers.some(layer => layer.id === layerId)) return;
      if (state.activeLayerId !== layerId) pushHistory();
      state.activeLayerId = layerId;
      renderLayersList();
    }

    function toggleLayerProp(layerId, prop) {
      if (!['visible', 'locked'].includes(prop)) return;
      const layer = state.layers.find(l => l.id === layerId);
      if (layer) {
        pushHistory();
        layer[prop] = !layer[prop];
        renderAll();
        scheduleAutosave();
      }
    }

    function addLayer() {
      const idx = state.layers.length + 1;
      const newLayer = {
        id: 'layer_' + Date.now(),
        name: `Lớp phân tích #${idx}`,
        visible: true,
        locked: false
      };
      pushHistory();
      state.layers.push(newLayer);
      state.activeLayerId = newLayer.id;
      updateStatsAndBars();
      scheduleAutosave();
    }

    function renderPalettePresets() {
      const container = document.getElementById('palette-presets-list');
      if (!container) return;
      container.innerHTML = COLOR_PALETTES.map(p => `
        <div class="p-2 rounded-xl border space-y-1.5" style="border-color: var(--panel-border);">
          <div class="flex items-center justify-between">
            <span class="font-semibold">${p.name}</span>
            <div class="flex gap-1">
              <span class="w-3.5 h-3.5 rounded-full border" style="background:${p.entityStroke}"></span>
              <span class="w-3.5 h-3.5 rounded-full border" style="background:${p.linkColor}"></span>
              <span class="w-3.5 h-3.5 rounded-full border" style="background:${p.unconfirmedColor}"></span>
            </div>
          </div>
          <div class="flex gap-1.5">
            <button onclick="applyColorPalette('${p.id}', false)" class="flex-1 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-medium">Áp dụng đang chọn</button>
            <button onclick="applyColorPalette('${p.id}', true)" class="flex-1 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800" style="border-color:var(--panel-border);">Toàn sơ đồ</button>
          </div>
        </div>
      `).join('');
    }

    function applyColorPalette(paletteId, applyAll) {
      const pal = COLOR_PALETTES.find(p => p.id === paletteId);
      if (!pal) return;
      pushHistory();

      if (applyAll) {
        state.entities.forEach(e => {
          e.strokeColor = pal.entityStroke;
          if (!e.customFill) {
            e.fillColor = pal.entityFill;
          }
          e.labelBorderColor = pal.labelStroke;
          e.textColor = pal.textColor;
        });
        state.links.forEach(l => {
          l.color = l.confirmed ? pal.linkColor : pal.unconfirmedColor;
        });
      } else {
        const sel = state.selection;
        if (sel.type === 'entity' || sel.type === 'multi') {
          sel.ids.forEach(id => {
            const e = state.entities.find(x => x.id === id);
            if (e) {
              e.strokeColor = pal.entityStroke;
              e.fillColor = pal.entityFill;
              e.customFill = false;
              e.labelBorderColor = pal.labelStroke;
              e.textColor = pal.textColor;
            }
          });
        } else if (sel.type === 'link') {
          sel.ids.forEach(id => {
            const l = state.links.find(x => x.id === id);
            if (l) l.color = l.confirmed ? pal.linkColor : pal.unconfirmedColor;
          });
        } else if (sel.type === 'textbox') {
          sel.ids.forEach(id => {
            const tb = state.textboxes.find(x => x.id === id);
            if (tb) {
              tb.bgColor = pal.entityFill;
              tb.borderColor = pal.entityStroke;
              tb.textColor = pal.textColor;
            }
          });
        }
      }
      renderAll();
      scheduleAutosave();
      showToast(`Đã áp dụng bảng màu: ${pal.name}`);
    }

    /*************************************************************************
     * MERMAID.JS TWO-WAY SYNCHRONIZATION
     *************************************************************************/
    function syncCanvasToMermaid() {
      const lines = ['graph TD'];
      const idMap = {};
      state.entities.forEach((e, idx) => {
        const safeId = `N${idx + 1}`;
        idMap[e.id] = safeId;
        const svgTitle = (e.customSvg && typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY[e.customSvg]) ? `[${SVG_REGISTRY[e.customSvg].label}]` : '';
        const textTitle = e.name || e.shapeText || (e.diagramShape ? 'Khối sơ đồ' : 'Thực thể');
        const cleanLabel = `${e.icon || svgTitle} ${textTitle}`.replace(/\n/g, ' ').replace(/"/g, "'").trim();
        lines.push(`  ${safeId}["${cleanLabel}"]`);
      });

      state.links.forEach(l => {
        const s = idMap[l.source];
        const t = idMap[l.target];
        if (!s || !t) return;
        const lbl = (l.label || '').replace(/"/g, "'").trim();
        const arrow = l.confirmed
          ? (l.arrowMode === 'both' ? '<-->' : (l.arrowMode === 'none' ? '---' : '-->'))
          : '-.->';
        if (lbl) {
          lines.push(`  ${s} ${arrow}|"${lbl}"| ${t}`);
        } else {
          lines.push(`  ${s} ${arrow} ${t}`);
        }
      });

      const ta = document.getElementById('mermaid-code-textarea');
      if (ta) ta.value = lines.join('\n');
    }

    function applyMermaidToCanvas() {
      const code = document.getElementById('mermaid-code-textarea').value;
      const lines = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('%%') && !l.startsWith('graph ') && !l.startsWith('flowchart '));
      if (lines.length === 0) return showToast('Chưa có cú pháp Mermaid hợp lệ');

      pushHistory();
      const nodeMap = new Map();
      const parsedLinks = [];

      const ensureNode = (rawId, rawLabel) => {
        if (!nodeMap.has(rawId)) {
          const clean = (rawLabel || rawId).replace(/^["'\[\(\{]+|["'\]\)\}]+$/g, '').trim();
          let icon = '👤';
          let strokeColor = '#2563eb';
          if (/0\d{8,10}|\+84/.test(clean)) { icon = '📱'; strokeColor = '#059669'; }
          else if (/\d{2}[A-Z]-\d{4,5}/.test(clean)) { icon = '🚗'; strokeColor = '#d97706'; }
          else if (/công ty|tập đoàn|ngân hàng/i.test(clean)) { icon = '🏢'; strokeColor = '#7c3aed'; }
          else if (/đường|phố|quận|hà nội|hcm|cầu giấy/i.test(clean)) { icon = '📍'; strokeColor = '#dc2626'; }

          nodeMap.set(rawId, {
            id: 'e_m_' + rawId,
            name: clean,
            subtitle: '',
            type: 'person_anon',
            shape: 'circle',
            icon,
            imageUrl: '',
            x: 200,
            y: 200,
            width: 74,
            height: 74,
            rotation: 0,
            strokeColor,
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: state.activeLayerId
          });
        } else if (rawLabel) {
          nodeMap.get(rawId).name = rawLabel.replace(/^["'\[\(\{]+|["'\]\)\}]+$/g, '').trim();
        }
        return nodeMap.get(rawId).id;
      };

      lines.forEach((line, idx) => {
        // Match link patterns: A --> B, A -.->|label| B, A <--> B, A --- B
        const linkMatch = line.match(/^([A-Za-z0-9_]+)(?:\[(.*?)\])?\s*(<-->|-->|-\.->|---)\s*(?:\|"?(.*?)"?\|)?\s*([A-Za-z0-9_]+)(?:\[(.*?)\])?/);
        if (linkMatch) {
          const [, srcKey, srcLbl, connector, relLbl, tgtKey, tgtLbl] = linkMatch;
          const srcId = ensureNode(srcKey, srcLbl);
          const tgtId = ensureNode(tgtKey, tgtLbl);
          const confirmed = connector !== '-.->';
          const arrowMode = connector === '<-->' ? 'both' : (connector === '---' ? 'none' : 'right');
          parsedLinks.push({
            id: 'l_m_' + idx + '_' + Date.now(),
            source: srcId,
            target: tgtId,
            label: relLbl || '',
            confirmed,
            arrowMode,
            curved: true,
            color: confirmed ? '#1e293b' : '#d97706',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: 0, y: 0 },
            labelAngle: 0,
            layerId: state.activeLayerId
          });
          return;
        }

        // Match standalone node definition: A["Label"]
        const nodeMatch = line.match(/^([A-Za-z0-9_]+)\s*[\[\(\{](.*?)[\]\)\}]/);
        if (nodeMatch) {
          ensureNode(nodeMatch[1], nodeMatch[2]);
        }
      });

      // Radial / Grid Auto-layout
      const entArr = Array.from(nodeMap.values());
      const cols = Math.max(2, Math.ceil(Math.sqrt(entArr.length)));
      entArr.forEach((ent, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        ent.x = 220 + col * 240;
        ent.y = 180 + row * 210;
      });

      state.entities = entArr;
      state.links = parsedLinks;
      state.selection = { type: null, ids: [] };
      renderAll();
      fitToScreen();
      scheduleAutosave();
      showToast(`Đã dựng ${entArr.length} thực thể & ${parsedLinks.length} liên kết từ Mermaid!`);
    }

    function copyMermaidCode() {
      const ta = document.getElementById('mermaid-code-textarea');
      if (!ta) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value)
          .then(() => showToast('Đã sao chép mã Mermaid.js'))
          .catch(() => {
            ta.select();
            document.execCommand('copy');
            showToast('Đã sao chép mã Mermaid.js');
          });
      } else {
        ta.select();
        document.execCommand('copy');
        showToast('Đã sao chép mã Mermaid.js');
      }
    }

