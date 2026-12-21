const DEFAULT_CATEGORIES = [
    { key: 'wheelchairs', label: 'Αμαξίδια', kind: 'primary' },
    { key: 'parts', label: 'Ανταλλακτικά', kind: 'primary' },
    { key: 'helpers', label: 'Βοηθήματα', kind: 'primary' },
    { key: 'lightweight', label: 'Ελαφριού τύπου', kind: 'secondary', parentKey: 'wheelchairs' },
    { key: 'rubber', label: 'Ελαστικά', kind: 'secondary', parentKey: 'parts' },
    { key: 'brakes', label: 'Φρένα', kind: 'secondary', parentKey: 'parts' },
    { key: 'wheels', label: 'Ζάντες', kind: 'secondary', parentKey: 'parts' },
    { key: 'wheelies', label: 'Ροδάκια', kind: 'secondary', parentKey: 'parts' },
    { key: 'athletic', label: 'Αθλητικά', kind: 'secondary', parentKey: 'wheelchairs' },
    { key: 'gallerian', label: 'Gallerian', kind: 'secondary', parentKey: 'wheelchairs' },
    { key: 'portfolio', label: 'Portfolio', kind: 'secondary', parentKey: 'wheelchairs' },
];

module.exports = { DEFAULT_CATEGORIES };