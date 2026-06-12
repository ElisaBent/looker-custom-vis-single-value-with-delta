(() => {
  // src/looker_kpi_single_value_tile.js
  looker.plugins.visualizations.add({
    id: "kpi_single_value_tile",
    label: "KPI Single Value Tile",
    options: {
      custom_title: {
        type: "string",
        label: "Tile Title Override",
        default: ""
      },
      comparison_label: {
        type: "string",
        label: "Comparison Label",
        default: ""
      },
      color_by_sign: {
        type: "boolean",
        label: "Color By Sign (negative=red, positive=green)",
        default: true
      },
      positive_is_good: {
        type: "boolean",
        label: "Positive Change Is Good (semantic mode only)",
        default: true
      },
      show_arrows: {
        type: "boolean",
        label: "Show Arrows",
        default: true
      },
      value_prefix: {
        type: "string",
        label: "Primary Value Prefix",
        default: ""
      },
      value_suffix: {
        type: "string",
        label: "Primary Value Suffix",
        default: ""
      },
      comparison_prefix: {
        type: "string",
        label: "Comparison Prefix",
        default: ""
      },
      comparison_suffix: {
        type: "string",
        label: "Comparison Suffix",
        default: ""
      },
      decimals: {
        type: "number",
        label: "Primary Value Decimals",
        default: 0
      },
      comparison_decimals: {
        type: "number",
        label: "Comparison Decimals",
        default: 1
      }
    },
    create: function(element) {
      element.style.margin = "0";
      element.style.padding = "0";
      element.style.height = "100%";
      element.style.width = "100%";
      element.innerHTML = `
      <style>
        * { box-sizing: border-box; }
        .kpi-tile {
          width: 100%;
          height: 100%;
          border: 1px solid #D9D9D9;
          background: #FFFFFF;
          padding: 12px 14px 10px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }
        .kpi-title {
          color: #6F6F6F;
          font-size: 17px;
          line-height: 1.2;
          margin-bottom: 8px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .kpi-value {
          color: #111111;
          font-size: 52px;
          line-height: 1;
          font-weight: 400;
          letter-spacing: -0.03em;
          margin-bottom: 10px;
        }
        .kpi-comparison-row {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .kpi-comparison-value {
          font-size: 17px;
          line-height: 1.1;
          font-weight: 400;
        }
        .kpi-comparison-label {
          font-size: 13px;
          color: #8A8A8A;
          line-height: 1.1;
        }
        .kpi-comparison-label.is-hidden {
          display: none;
        }
        .kpi-positive { color: #22A064; }
        .kpi-negative { color: #DE6A5D; }
        .kpi-neutral { color: #8A8A8A; }
      </style>
      <div class="kpi-tile">
        <div class="kpi-title"></div>
        <div class="kpi-value"></div>
        <div class="kpi-comparison-row">
          <div class="kpi-comparison-value"></div>
          <div class="kpi-comparison-label"></div>
        </div>
      </div>
    `;
    },
    updateAsync: function(data, element, config, queryResponse, details, done) {
      this.clearErrors();
      if (!data || !data.length) {
        this.addError({
          title: "No Data",
          message: "This visualization needs a query that returns exactly one row."
        });
        done();
        return;
      }
      const fields = queryResponse.fields || {};
      const measures = fields.measure_like || [];
      if (measures.length < 2) {
        this.addError({
          title: "Missing Measures",
          message: "Use at least two measures: main value first, comparison value second."
        });
        done();
        return;
      }
      const row = data[0];
      const primaryMeasure = measures[0];
      const comparisonMeasure = measures[1];
      const primaryCell = row[primaryMeasure.name];
      const comparisonCell = row[comparisonMeasure.name];
      const primaryRaw = cellValue(primaryCell);
      const comparisonRaw = cellValue(comparisonCell);
      const title = config.custom_title || primaryMeasure.label_short || primaryMeasure.label || "KPI";
      const comparisonLabel = config.comparison_label || "";
      const colorBySign = booleanConfig(config.color_by_sign, true);
      const positiveIsGood = booleanConfig(config.positive_is_good, true);
      const showArrows = booleanConfig(config.show_arrows, true);
      const decimals = numberConfig(config.decimals, 0);
      const comparisonDecimals = numberConfig(config.comparison_decimals, 1);
      const titleNode = element.querySelector(".kpi-title");
      const valueNode = element.querySelector(".kpi-value");
      const comparisonValueNode = element.querySelector(".kpi-comparison-value");
      const comparisonLabelNode = element.querySelector(".kpi-comparison-label");
      if (!titleNode || !valueNode || !comparisonValueNode || !comparisonLabelNode) {
        this.addError({
          title: "Render Error",
          message: "Visualization layout is missing. Try refreshing the tile."
        });
        done();
        return;
      }
      titleNode.textContent = title;
      valueNode.textContent = formatValue(
        primaryCell,
        primaryRaw,
        config.value_prefix || "",
        config.value_suffix || "",
        decimals
      );
      if (comparisonLabel) {
        comparisonLabelNode.textContent = comparisonLabel;
        comparisonLabelNode.classList.remove("is-hidden");
      } else {
        comparisonLabelNode.textContent = "";
        comparisonLabelNode.classList.add("is-hidden");
      }
      const directionClass = comparisonClass(comparisonRaw, positiveIsGood, colorBySign);
      comparisonValueNode.className = `kpi-comparison-value ${directionClass}`;
      comparisonValueNode.textContent = `${arrowFor(comparisonRaw, positiveIsGood, showArrows, colorBySign)}${formatValue(
        comparisonCell,
        comparisonRaw,
        config.comparison_prefix || "",
        config.comparison_suffix || "",
        comparisonDecimals
      )}`.trim();
      done();
    }
  });
  function cellValue(cell) {
    if (!cell) return null;
    if (cell.value === null || cell.value === void 0) return null;
    if (typeof cell.value === "number") return cell.value;
    const normalized = String(cell.value).replace(/[%,$]/g, "").replace(/,/g, "");
    const parsed = Number(normalized);
    return Number.isNaN(parsed) ? null : parsed;
  }
  function formatValue(cell, raw, prefix, suffix, decimals) {
    if (cell && typeof cell.rendered === "string" && !prefix && !suffix) {
      return cell.rendered;
    }
    if (raw === null || raw === void 0) return "\u2013";
    const formatted = Number(raw).toLocaleString(void 0, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    return `${prefix}${formatted}${suffix}`;
  }
  function comparisonClass(value, positiveIsGood, colorBySign) {
    if (value === null || value === 0) return "kpi-neutral";
    if (colorBySign) {
      return value > 0 ? "kpi-positive" : "kpi-negative";
    }
    if (positiveIsGood) {
      return value > 0 ? "kpi-positive" : "kpi-negative";
    }
    return value > 0 ? "kpi-negative" : "kpi-positive";
  }
  function arrowFor(value, positiveIsGood, showArrows, colorBySign) {
    if (!showArrows || value === null || value === 0) return "";
    if (colorBySign) {
      return value > 0 ? "\u2191 " : "\u2193 ";
    }
    const improving = positiveIsGood ? value > 0 : value < 0;
    return improving ? "\u2191 " : "\u2193 ";
  }
  function booleanConfig(value, fallback) {
    if (value === void 0 || value === null) return fallback;
    if (typeof value === "boolean") return value;
    return String(value).toLowerCase() === "true";
  }
  function numberConfig(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
})();
