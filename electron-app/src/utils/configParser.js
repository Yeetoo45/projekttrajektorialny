export const parseConfig = (text) => {
    const config = {};
    text.split('\n').forEach(line => {
        if (line.trim() && line.includes('=')) {
            const [key, value] = line.split('=');
            config[key.trim()] = value.trim();
        }
    });
    return config;
};

export const stringifyConfig = (config) => {
    return Object.entries(config)
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');
};
