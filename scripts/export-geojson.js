const fs = require('fs');
const path = require('path');
const pool = require('../db');
const { ALLOWED_TABLES, quoteIdent } = require('../server');

const OUT_DIR = path.join(__dirname, '..', 'public', 'data');

async function exportAll() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const metaList = [];
  let totalBytes = 0;

  for (const [key, cfg] of Object.entries(ALLOWED_TABLES)) {
    const tableSql = quoteIdent(cfg.table);
    const geomSql = quoteIdent(cfg.geomCol);
    const geomKeyLiteral = cfg.geomCol.replace(/'/g, "''");

    const query = `
      SELECT jsonb_build_object(
        'type', 'FeatureCollection',
        'features', COALESCE(jsonb_agg(
          jsonb_build_object(
            'type', 'Feature',
            'geometry', ST_AsGeoJSON(
              CASE
                WHEN ST_SRID(${geomSql}) = 0 THEN ST_SetSRID(${geomSql}, 4326)
                WHEN ST_SRID(${geomSql}) <> 4326 THEN ST_Transform(${geomSql}, 4326)
                ELSE ${geomSql}
              END,
              6
            )::jsonb,
            'properties', to_jsonb(t) - '${geomKeyLiteral}'
          )
        ), '[]'::jsonb)
      ) AS geojson
      FROM ${tableSql} AS t
      WHERE ${geomSql} IS NOT NULL;
    `;

    const result = await pool.query(query);
    const geojson = result.rows[0].geojson;
    const content = JSON.stringify(geojson);
    const outFile = path.join(OUT_DIR, `${key}.geojson`);
    fs.writeFileSync(outFile, content, 'utf8');

    const sizeBytes = Buffer.byteLength(content, 'utf8');
    totalBytes += sizeBytes;

    metaList.push({
      key,
      label: cfg.label,
      group: cfg.group,
      geomType: cfg.geomType,
      icon: cfg.icon ?? null,
      color: cfg.color,
      fillOpacity: cfg.fillOpacity ?? null,
      weight: cfg.weight ?? null,
      dashArray: cfg.dashArray ?? null,
      defaultOn: Boolean(cfg.defaultOn),
      village: Boolean(cfg.village),
      count: Array.isArray(geojson.features) ? geojson.features.length : 0,
    });

    console.log(
      `OK ${key}: ${geojson.features.length} fitur (${(sizeBytes / 1024).toFixed(1)} KB)`
    );
  }

  const layersJsonPath = path.join(OUT_DIR, 'layers.json');
  fs.writeFileSync(layersJsonPath, JSON.stringify(metaList, null, 2), 'utf8');

  console.log(
    `\nSelesai! ${metaList.length} layer diekspor ke public/data/ (total ${(totalBytes / 1024 / 1024).toFixed(2)} MB).`
  );
}

exportAll()
  .catch((err) => {
    console.error('Gagal export data:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
