project_name: "viz-kpi-single-value-tile"

constant: VIS_LABEL {
  value: "KPI Single Value Tile"
  export: override_optional
}

constant: VIS_ID {
  value: "kpi_single_value_tile"
  export: override_optional
}

constant: VIS_URL {
  value: "https://elisabent.github.io/looker-custom-vis-single-value-with-delta/looker_kpi_single_value_tile.js"
  export: override_optional
}

visualization: {
  id: "@{VIS_ID}"
  url: "@{VIS_URL}"
  label: "@{VIS_LABEL}"
}
