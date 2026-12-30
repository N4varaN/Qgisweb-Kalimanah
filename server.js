const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Daftar layer spasial yang sesuai dengan nama tabel di database PostGIS (db_kalimanah)
const ALLOWED_TABLES = {
  // --- Batas Wilayah ---
  kecamatan_kalimanah: {
    table: 'Kecamatan Kalimanah',
    geomCol: 'geom',
    label: 'Batas Kec. Kalimanah (17 Desa)',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#8e0f0f',
    fillOpacity: 0.05,
    weight: 2.5,
    dashArray: '5, 5',
    defaultOn: true,
    zIndex: 100,
  },
  kalikabong: {
    table: 'Kalikabong',
    geomCol: 'geom',
    label: 'Kel. Kalikabong',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#dc2626',
    fillOpacity: 0.14,
    weight: 2.5,
    defaultOn: true,
    village: true,
    zIndex: 110,
  },
  grecol: {
    table: 'Grecol',
    geomCol: 'geom',
    label: 'Desa Grecol',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#2563eb',
    fillOpacity: 0.12,
    weight: 2.5,
    defaultOn: true,
    village: true,
    zIndex: 110,
  },
  karangmanyar: {
    table: 'Karangmanyar',
    geomCol: 'geom',
    label: 'Kel. Karangmanyar',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#059669',
    fillOpacity: 0.12,
    weight: 2.5,
    defaultOn: true,
    village: true,
    zIndex: 110,
  },
  karangpetir: {
    table: 'Karangpetir',
    geomCol: 'geom',
    label: 'Desa Karangpetir',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#9333ea',
    fillOpacity: 0.12,
    weight: 2.5,
    defaultOn: true,
    village: true,
    zIndex: 110,
  },
  mewek: {
    table: 'Mewek',
    geomCol: 'geom',
    label: 'Kel. Mewek',
    group: 'Batas Wilayah',
    geomType: 'polygon',
    color: '#ea580c',
    fillOpacity: 0.12,
    weight: 2.5,
    defaultOn: true,
    village: true,
    zIndex: 110,
  },

  // --- Jaringan Jalan ---
  jalan_desa: {
    table: 'Jalan Desa',
    geomCol: 'geom',
    label: 'Jalan Kalikabong',
    group: 'Jaringan Jalan',
    geomType: 'line',
    color: '#f59e0b',
    weight: 2.5,
    defaultOn: true,
    zIndex: 200,
  },
  jalan_grecol: {
    table: 'Jalan Grecol',
    geomCol: 'geom',
    label: 'Jalan Grecol',
    group: 'Jaringan Jalan',
    geomType: 'line',
    color: '#3b82f6',
    weight: 2.2,
    defaultOn: true,
    zIndex: 200,
  },
  jalan_karangmanyar: {
    table: 'Jalan Karangmanyar',
    geomCol: 'geom',
    label: 'Jalan Karangmanyar',
    group: 'Jaringan Jalan',
    geomType: 'line',
    color: '#10b981',
    weight: 2.2,
    defaultOn: true,
    zIndex: 200,
  },
  jalan_mewek: {
    table: 'Jalan Mewek',
    geomCol: 'geom',
    label: 'Jalan Mewek',
    group: 'Jaringan Jalan',
    geomType: 'line',
    color: '#f97316',
    weight: 2.2,
    defaultOn: true,
    zIndex: 200,
  },

  // --- Fasilitas & Titik (Point) ---
  pemerintahan: {
    table: 'Pemerintahan1',
    geomCol: 'geom',
    label: 'Pemerintahan',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'government',
    color: '#b91c1c',
    defaultOn: true,
  },
  kesehatan: {
    table: 'Kesehatan1',
    geomCol: 'geom',
    label: 'Kesehatan',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'hospital',
    color: '#e11d48',
    defaultOn: true,
  },
  pendidikan: {
    table: 'Pendidikan1',
    geomCol: 'geom',
    label: 'Pendidikan',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'school',
    color: '#2563eb',
    defaultOn: true,
  },
  tempat_ibadah: {
    table: 'Tempat Ibadah1',
    geomCol: 'geom',
    label: 'Tempat Ibadah',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'mosque',
    color: '#15803d',
    defaultOn: true,
  },
  pelayanan_umum: {
    table: 'Pelayanan Umum1',
    geomCol: 'geom',
    label: 'Pelayanan Umum',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'shield',
    color: '#0e7490',
    defaultOn: true,
  },
  lapangan: {
    table: 'Lapangan1',
    geomCol: 'geom',
    label: 'Lapangan',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'sport',
    color: '#4d7c0f',
    defaultOn: true,
  },
  transportasi: {
    table: 'Transportasi1',
    geomCol: 'geom',
    label: 'Transportasi',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'bus',
    color: '#4338ca',
    defaultOn: true,
  },
  bioskop: {
    table: 'Bioskop1',
    geomCol: 'geom',
    label: 'Bioskop',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'cinema',
    color: '#7e22ce',
    defaultOn: true,
  },
  tugu: {
    table: 'Tugu1',
    geomCol: 'geom',
    label: 'Tugu / Landmark',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'monument',
    color: '#b45309',
    defaultOn: true,
  },
  perbelanjaan: {
    table: 'Perbelanjaan1',
    geomCol: 'geom',
    label: 'Perbelanjaan',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'shop',
    color: '#ea580c',
    defaultOn: false,
  },
  pabrik: {
    table: 'Pabrik1',
    geomCol: 'geom',
    label: 'Pabrik / Industri',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'factory',
    color: '#334155',
    defaultOn: false,
  },
  kuburan: {
    table: 'Kuburan1',
    geomCol: 'geom',
    label: 'Pemakaman',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'cemetery',
    color: '#4b5563',
    defaultOn: false,
  },
  point_rumah: {
    table: 'PointRumah',
    geomCol: 'geom',
    label: 'Titik Rumah',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'home',
    color: '#92400e',
    defaultOn: false,
  },
  point_grecol: {
    table: 'Point Grecol',
    geomCol: 'geom',
    label: 'Titik POI Grecol',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'pin',
    color: '#0284c7',
    defaultOn: false,
  },
  point_mewek: {
    table: 'Point Mewek',
    geomCol: 'geom',
    label: 'Titik POI Mewek',
    group: 'Fasilitas & Titik',
    geomType: 'point',
    icon: 'pin',
    color: '#c2410c',
    defaultOn: false,
  },

  // --- Bangunan (Poligon, SRID 0 di DB tapi koordinat sudah WGS84) ---
  bangunan_kalikabong: {
    table: 'bangunankalikabong',
    geomCol: 'geom',
    label: 'Bangunan Kalikabong',
    group: 'Bangunan',
    geomType: 'polygon',
    color: '#991b1b',
    fillOpacity: 0.45,
    weight: 0.6,
    defaultOn: false,
  },
  bangunan_grecol: {
    table: 'grecolbangunan',
    geomCol: 'geom',
    label: 'Bangunan Grecol',
    group: 'Bangunan',
    geomType: 'polygon',
    color: '#1e40af',
    fillOpacity: 0.45,
    weight: 0.6,
    defaultOn: false,
  },
  bangunan_karangmanyar: {
    table: 'bangunankarangmanyar',
    geomCol: 'geom',
    label: 'Bangunan Karangmanyar',
    group: 'Bangunan',
    geomType: 'polygon',
    color: '#065f46',
    fillOpacity: 0.45,
    weight: 0.6,
    defaultOn: false,
  },
  bangunan_karangpetir: {
    table: 'bangunankarangpetir',
    geomCol: 'geom',
    label: 'Bangunan Karangpetir',
    group: 'Bangunan',
    geomType: 'polygon',
    color: '#6b21a8',
    fillOpacity: 0.45,
    weight: 0.6,
    defaultOn: false,
  },
  bangunan_mewek: {
    table: 'bangunanmewek',
    geomCol: 'geom',
    label: 'Bangunan Mewek',
    group: 'Bangunan',
    geomType: 'polygon',
    color: '#9a3412',
    fillOpacity: 0.45,
    weight: 0.6,
    defaultOn: false,
  },
};

function quoteIdent(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`;
}

// Tes koneksi database
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT PostGIS_Version() AS version;');
    res.json({ status: 'ok', postgis: result.rows[0].version });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daftar metadata semua layer beserta jumlah fitur
app.get('/api/layers', async (req, res) => {
  try {
    const entries = Object.entries(ALLOWED_TABLES);
    const layers = await Promise.all(
      entries.map(async ([key, cfg]) => {
        let count = 0;
        try {
          const r = await pool.query(
            `SELECT COUNT(*)::int AS cnt FROM ${quoteIdent(cfg.table)} WHERE ${quoteIdent(cfg.geomCol)} IS NOT NULL;`
          );
          count = r.rows[0].cnt;
        } catch (err) {
          console.error(`Gagal menghitung fitur ${cfg.table}:`, err.message);
        }

        return {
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
          count,
        };
      })
    );
    res.json(layers);
  } catch (err) {
    console.error('Error mengambil daftar layer:', err.message);
    res.status(500).json({ error: 'Gagal mengambil daftar layer' });
  }
});

// Endpoint dinamis untuk mengambil layer dalam format GeoJSON
app.get('/api/layers/:key', async (req, res) => {
  const layerConfig = ALLOWED_TABLES[req.params.key];
  if (!layerConfig) {
    return res.status(404).json({ error: 'Layer tidak ditemukan' });
  }

  const tableSql = quoteIdent(layerConfig.table);
  const geomSql = quoteIdent(layerConfig.geomCol);
  const geomKeyLiteral = layerConfig.geomCol.replace(/'/g, "''");

  // Tangani tabel dengan SRID 0 (koordinat sudah WGS84) agar ST_Transform tidak error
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

  try {
    const result = await pool.query(query);
    res.json(result.rows[0].geojson);
  } catch (err) {
    console.error(`Error query layer ${layerConfig.table}:`, err.message);
    res.status(500).json({ error: `Gagal mengambil data spasial: ${err.message}` });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

module.exports = { app, ALLOWED_TABLES, quoteIdent };
