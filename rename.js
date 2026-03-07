const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

walkDir('./src', function (filePath) {
    if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let newContent = content
            .replace(/Rhema Church OS/g, 'Rhema Suite')
            .replace(/Rhema Platform/g, 'Rhema Suite')
            .replace(/Rhema Global/g, 'Rhema Suite')
            .replace(/Rhema App/g, 'Rhema Suite App')
            .replace(/Rhema Church/g, 'Rhema Suite')
            .replace(/Church CMS/g, 'Rhema Suite')
            .replace(/Rhema AI/g, 'Rhema Suite AI')
            .replace(/RhemaLife/g, 'RhemaSuiteLife')
            .replace(/RHEMA(?!\w)/g, 'RHEMA SUITE')
            .replace(/Rhema(?!\w| Suite|Suite)/g, 'Rhema Suite');

        if (content !== newContent) {
            fs.writeFileSync(filePath, newContent, 'utf8');
            console.log('Updated', filePath);
        }
    }
});

// Update package.json
let pkgPath = './package.json';
let pkgContent = fs.readFileSync(pkgPath, 'utf8');
let pkgNew = pkgContent.replace(/"name":\s*"rhema-cms"/, '"name": "rhema-suite"');
if (pkgContent !== pkgNew) {
    fs.writeFileSync(pkgPath, pkgNew, 'utf8');
    console.log('Updated package.json');
}
