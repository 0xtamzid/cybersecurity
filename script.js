// DOM Elements
const sortBtn = document.getElementById('sortBtn');
const viewBtn = document.getElementById('viewBtn');
const toolsList = document.getElementById('toolsList');
const settingsList = document.getElementById('settingsList');

// File Data
const fileData = {
    tools: [
        { id: 1, name: 'Script.js', type: 'JavaScript File', date: 'Today', icon: 'JS' },
        { id: 2, name: 'style.css', type: 'CSS File', date: 'Today', icon: 'CSS' },
        { id: 3, name: 'index.html', type: 'HTML File', date: 'Today', icon: 'HTML' }
    ],
    settings: [
        { id: 4, name: 'Desktop', type: 'Folder', date: 'Earlier this week', icon: '📁' },
        { id: 5, name: 'Downloads', type: 'Folder', date: 'Earlier this week', icon: '📁' }
    ]
};

// State Management
let currentSort = 'name';
let currentView = 'list';
let selectedFiles = new Set();

// Initialize App
function init() {
    renderFiles();
    setupEventListeners();
    updateUI();
}

// Render Files
function renderFiles() {
    renderTools();
    renderSettings();
}

function renderTools() {
    const sortedTools = sortFiles(fileData.tools, currentSort);
    toolsList.innerHTML = '';
    
    // Group by date
    const groupedTools = groupByDate(sortedTools);
    
    Object.entries(groupedTools).forEach(([date, files]) => {
        const dateGroup = createDateGroup(date, files);
        toolsList.appendChild(dateGroup);
    });
}

function renderSettings() {
    const sortedSettings = sortFiles(fileData.settings, currentSort);
    settingsList.innerHTML = '';
    
    // Group by date
    const groupedSettings = groupByDate(sortedSettings);
    
    Object.entries(groupedSettings).forEach(([date, files]) => {
        const dateGroup = createDateGroup(date, files);
        settingsList.appendChild(dateGroup);
    });
}

// Helper Functions
function groupByDate(files) {
    return files.reduce((groups, file) => {
        const date = file.date;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(file);
        return groups;
    }, {});
}

function createDateGroup(date, files) {
    const dateGroup = document.createElement('div');
    dateGroup.className = 'date-group';
    
    const dateHeader = document.createElement('h3');
    dateHeader.textContent = date;
    dateGroup.appendChild(dateHeader);
    
    const fileList = document.createElement('ul');
    fileList.className = 'file-list';
    
    files.forEach(file => {
        const fileItem = createFileItem(file);
        fileList.appendChild(fileItem);
    });
    
    dateGroup.appendChild(fileList);
    return dateGroup;
}

function createFileItem(file) {
    const li = document.createElement('li');
    li.className = `file-item ${selectedFiles.has(file.id) ? 'selected' : ''}`;
    li.dataset.id = file.id;
    
    // Checkbox
    const checkboxContainer = document.createElement('div');
    checkboxContainer.className = 'checkbox-container';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `file-${file.id}`;
    checkbox.checked = selectedFiles.has(file.id);
    
    const checkboxLabel = document.createElement('label');
    checkboxLabel.htmlFor = `file-${file.id}`;
    
    checkboxContainer.appendChild(checkbox);
    checkboxContainer.appendChild(checkboxLabel);
    li.appendChild(checkboxContainer);
    
    // File Icon
    const fileIcon = document.createElement('div');
    fileIcon.className = 'file-icon';
    fileIcon.textContent = file.icon;
    li.appendChild(fileIcon);
    
    // File Info
    const fileInfo = document.createElement('div');
    fileInfo.className = 'file-info';
    
    const fileName = document.createElement('div');
    fileName.className = 'file-name';
    fileName.textContent = file.name;
    
    const fileType = document.createElement('div');
    fileType.className = 'file-type';
    fileType.textContent = file.type;
    
    fileInfo.appendChild(fileName);
    fileInfo.appendChild(fileType);
    li.appendChild(fileInfo);
    
    // File Actions
    const fileActions = document.createElement('div');
    fileActions.className = 'file-actions';
    
    const downloadBtn = createActionButton('⬇️', 'Download', () => downloadFile(file));
    const deleteBtn = createActionButton('🗑️', 'Delete', () => deleteFile(file.id));
    
    fileActions.appendChild(downloadBtn);
    fileActions.appendChild(deleteBtn);
    li.appendChild(fileActions);
    
    // Event Listeners
    checkbox.addEventListener('change', () => toggleFileSelection(file.id));
    li.addEventListener('click', (e) => {
        if (!e.target.closest('.file-actions') && !e.target.closest('.checkbox-container')) {
            openFile(file);
        }
    });
    
    return li;
}

function createActionButton(icon, title, onClick) {
    const button = document.createElement('button');
    button.className = 'action-btn';
    button.innerHTML = icon;
    button.title = title;
    button.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
    });
    return button;
}

// Sort Files
function sortFiles(files, sortBy) {
    return [...files].sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'date':
                return new Date(b.date) - new Date(a.date);
            case 'type':
                return a.type.localeCompare(b.type);
            default:
                return 0;
        }
    });
}

// File Actions
function toggleFileSelection(fileId) {
    if (selectedFiles.has(fileId)) {
        selectedFiles.delete(fileId);
    } else {
        selectedFiles.add(fileId);
    }
    updateUI();
    renderFiles();
}

function downloadFile(file) {
    console.log(`Downloading: ${file.name}`);
    alert(`Downloading ${file.name}...`);
    
    // In a real app, this would trigger an actual download
    const blob = new Blob([`// ${file.name}\n// This is a sample ${file.type}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function deleteFile(fileId) {
    if (confirm('Are you sure you want to delete this file?')) {
        console.log(`Deleting file: ${fileId}`);
        
        // Remove from tools
        fileData.tools = fileData.tools.filter(file => file.id !== fileId);
        
        // Remove from settings
        fileData.settings = fileData.settings.filter(file => file.id !== fileId);
        
        // Remove from selected files
        selectedFiles.delete(fileId);
        
        renderFiles();
        updateUI();
    }
}

function openFile(file) {
    console.log(`Opening: ${file.name}`);
    
    // Create a preview modal
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 8px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    `;
    
    modalContent.innerHTML = `
        <h3 style="margin-bottom: 15px;">${file.name}</h3>
        <p><strong>Type:</strong> ${file.type}</p>
        <p><strong>Date:</strong> ${file.date}</p>
        <div style="margin-top: 20px; padding: 15px; background: #f5f5f5; border-radius: 4px;">
            <pre style="margin: 0;">File content preview...</pre>
        </div>
        <div style="margin-top: 20px; display: flex; gap: 10px;">
            <button id="closeModal" style="padding: 8px 16px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.id === 'closeModal') {
            document.body.removeChild(modal);
        }
    });
}

// UI Updates
function updateUI() {
    // Update sort button text
    sortBtn.innerHTML = `Sort (${currentSort})`;
    
    // Update view button text
    viewBtn.innerHTML = `View (${currentView})`;
    
    // Update header with selection count
    const selectionCount = selectedFiles.size;
    const selectionText = selectionCount > 0 ? 
        ` - ${selectionCount} file${selectionCount > 1 ? 's' : ''} selected` : '';
    
    const header = document.querySelector('.header h1');
    if (header) {
        header.textContent = `Downloads${selectionText}`;
    }
}

// Event Listeners Setup
function setupEventListeners() {
    // Sort Button
    sortBtn.addEventListener('click', () => {
        const sortOptions = ['name', 'date', 'type'];
        const currentIndex = sortOptions.indexOf(currentSort);
        currentSort = sortOptions[(currentIndex + 1) % sortOptions.length];
        renderFiles();
        updateUI();
    });
    
    // View Button
    viewBtn.addEventListener('click', () => {
        const viewOptions = ['list', 'grid', 'details'];
        const currentIndex = viewOptions.indexOf(currentView);
        currentView = viewOptions[(currentIndex + 1) % viewOptions.length];
        
        // Update view classes
        document.body.className = '';
        document.body.classList.add(`view-${currentView}`);
        
        updateUI();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+A to select all
        if (e.ctrlKey && e.key === 'a') {
            e.preventDefault();
            const allFileIds = [...fileData.tools, ...fileData.settings].map(f => f.id);
            selectedFiles = new Set(allFileIds);
            renderFiles();
            updateUI();
        }
        
        // Escape to clear selection
        if (e.key === 'Escape') {
            selectedFiles.clear();
            renderFiles();
            updateUI();
        }
    });
}

// Additional CSS for different views
const viewStyles = document.createElement('style');
viewStyles.textContent = `
    .view-grid .file-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 15px;
    }
    
    .view-grid .file-item {
        flex-direction: column;
        text-align: center;
        padding: 20px;
    }
    
    .view-grid .file-icon {
        margin-right: 0;
        margin-bottom: 15px;
        width: 60px;
        height: 60px;
        font-size: 24px;
    }
    
    .view-grid .file-actions {
        margin-top: 10px;
    }
    
    .view-details .file-item {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: center;
    }
`;

document.head.appendChild(viewStyles);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fileData,
        sortFiles,
        groupByDate,
        toggleFileSelection,
        downloadFile
    };
}