const fs = require('fs');
const path = require('path');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
            if (fullPath.includes('config.js')) continue;

            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // Fix the quotes to backticks for already replaced instances
            if (content.match(/"\$\{API_BASE_URL\}([^"]*)"/g)) {
                content = content.replace(/"\$\{API_BASE_URL\}([^"]*)"/g, '`${API_BASE_URL}$1`');
                modified = true;
            }
            if (content.match(/'\$\{API_BASE_URL\}([^']*)'/g)) {
                content = content.replace(/'\$\{API_BASE_URL\}([^']*)'/g, '`${API_BASE_URL}$1`');
                modified = true;
            }

            // Also check for any remaining localhost strings
            if (content.includes('http://localhost:5000')) {
                content = content.replace(/http:\/\/localhost:5000/g, '${API_BASE_URL}');
                content = content.replace(/"\$\{API_BASE_URL\}([^"]*)"/g, '`${API_BASE_URL}$1`');
                content = content.replace(/'\$\{API_BASE_URL\}([^']*)'/g, '`${API_BASE_URL}$1`');
                modified = true;
            }

            // Inject the import at the top of the file
            if (content.includes('API_BASE_URL') && !content.includes('import API_BASE_URL')) {
                const srcDir = path.resolve(__dirname, 'src');
                const fileDir = path.dirname(fullPath);
                let relPath = path.relative(fileDir, path.join(srcDir, 'config'));
                if (!relPath.startsWith('.')) relPath = './' + relPath;
                relPath = relPath.replace(/\\/g, '/');

                content = `import API_BASE_URL from '${relPath}';\n` + content;
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content);
                console.log('Fixed:', fullPath);
            }
        }
    }
}

processDir(path.join(__dirname, 'src'));
