// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // DOM elements
    const themeToggle = document.getElementById('themeToggle');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const generateButton = document.getElementById('generateButton');
    const uploadButton = document.getElementById('uploadButton');
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('uploadQR');
    const pasteButton = document.getElementById('pasteButton');
    
    // Initialize the app
    initApp();
    
    // Theme toggle functionality
    themeToggle.addEventListener('click', toggleTheme);
    
    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // QR code generation
    generateButton.addEventListener('click', generateQRCode);
    
    // File upload button
    uploadButton.addEventListener('click', () => {
        fileInput.click();
    });
    
    // Handle file selection
    fileInput.addEventListener('change', handleFileUpload);
    
    // Paste button functionality
    pasteButton.addEventListener('click', pasteLink);
    
    // Drag and drop functionality
    setupDragAndDrop();
    
    // Initialize the application
    function initApp() {
        // Check for saved theme preference, default to dark if none exists
        const savedTheme = localStorage.getItem('theme');
        
        // If theme is explicitly set to 'light', use it, otherwise default to dark
        if (savedTheme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            updateThemeIcon('light');
        } else {
            // Set dark theme as default
            document.documentElement.setAttribute('data-theme', 'dark');
            updateThemeIcon('dark');
            
            // Save dark theme preference if no preference exists
            if (!savedTheme) {
                localStorage.setItem('theme', 'dark');
            }
        }
        
        // Focus on input field
        document.getElementById('linkInput').focus();
    }
    
    // Toggle between light and dark theme
    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        updateThemeIcon(newTheme);
    }
    
    // Update the theme toggle icon
    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fas fa-moon';  // Moon icon for dark theme
        } else {
            icon.className = 'fas fa-sun';   // Sun icon for light theme
        }
    }
    
    // Switch between tabs
    function switchTab(tabName) {
        // Update tab buttons
        tabButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Show selected tab content
        tabContents.forEach(content => {
            if (content.id === tabName + 'Tab') {
                content.style.display = 'block';
            } else {
                content.style.display = 'none';
            }
        });
        
        // Reset containers
        document.getElementById('qrCodeContainer').style.display = 'none';
        document.getElementById('uploadedQRContainer').style.display = 'none';
    }
    
    // Set up drag and drop functionality
    function setupDragAndDrop() {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => {
                dropArea.classList.add('active');
            });
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => {
                dropArea.classList.remove('active');
            });
        });
        
        dropArea.addEventListener('drop', handleDrop);
    }
    
    // Handle dropped files
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length) {
            processFile(files[0]);
        }
    }
    
    // Process uploaded file
    function handleFileUpload(event) {
        const file = event.target.files[0];
        if (file) {
            processFile(file);
        }
    }
    
    // Common file processing logic
    function processFile(file) {
        // Check file type
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image file (PNG, JPG, JPEG, or WebP)');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            scanQRCode(e.target.result);
        };
        reader.readAsDataURL(file);
    }
    
    // Scan QR code from image
    function scanQRCode(imageSrc) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            context.drawImage(img, 0, 0, img.width, img.height);
            
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            
            if (code) {
                document.getElementById('scannedLink').value = code.data;
                document.getElementById('uploadedQRContainer').style.display = 'block';
            } else {
                alert('No QR code found in the image!');
            }
        };
        img.src = imageSrc;
    }
});

// Function to paste link from clipboard
async function pasteLink() {
    try {
        const text = await navigator.clipboard.readText();
        document.getElementById('linkInput').value = text;
    } catch (err) {
        console.error('Failed to read clipboard contents: ', err);
        alert('Unable to paste from clipboard. Please check your browser permissions.');
    }
}

// Function to generate QR code
function generateQRCode() {
    const linkInput = document.getElementById('linkInput').value.trim();
    
    if (!linkInput) {
        alert('Please enter a link first!');
        return;
    }
    
    const qrCodeContainer = document.getElementById('qrCode');
    qrCodeContainer.innerHTML = '';
    
    // Using toDataURL for better compatibility
    QRCode.toDataURL(linkInput, { 
        errorCorrectionLevel: 'H',
        width: 200,
        margin: 1,
        color: {
            dark: '#000000',
            light: '#ffffff'
        }
    }, function(error, url) {
        if (error) {
            console.error(error);
            alert('Error generating QR code!');
        } else {
            // Create an image element with the QR code
            const img = document.createElement('img');
            img.src = url;
            img.alt = 'QR Code';
            qrCodeContainer.appendChild(img);
            
            document.getElementById('qrCodeContainer').style.display = 'block';
        }
    });
}

// Function to download QR code as image
function downloadImage() {
    const qrCodeImage = document.querySelector('#qrCode img');
    if (!qrCodeImage) {
        alert('Please generate a QR code first!');
        return;
    }
    
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = qrCodeImage.src;
    link.click();
}

// Function to download QR code as PDF
function downloadPDF() {
    const qrCodeImage = document.querySelector('#qrCode img');
    if (!qrCodeImage) {
        alert('Please generate a QR code first!');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });
    
    const imgWidth = 50;
    const imgHeight = 50;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const xPos = (pageWidth - imgWidth) / 2;
    const yPos = (pageHeight - imgHeight) / 2;
    
    pdf.addImage(qrCodeImage.src, 'PNG', xPos, yPos, imgWidth, imgHeight);
    
    // Add the link text at the bottom
    const link = document.getElementById('linkInput').value.trim();
    if (link) {
        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 255);
        pdf.text(link, pageWidth / 2, yPos + imgHeight + 10, { align: 'center' });
    }
    
    pdf.save('qrcode.pdf');
}

// Function to copy scanned link
function copyScannedLink() {
    const scannedLink = document.getElementById('scannedLink');
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(scannedLink.value)
            .then(() => {
                // Visual feedback
                const copyButton = document.querySelector('.action-buttons button:first-child');
                const originalText = copyButton.innerHTML;
                copyButton.innerHTML = '<i class="fas fa-check"></i> Copied!';
                
                setTimeout(() => {
                    copyButton.innerHTML = originalText;
                }, 2000);
            })
            .catch(err => {
                console.error('Failed to copy: ', err);
                fallbackCopy();
            });
    } else {
        fallbackCopy();
    }
    
    function fallbackCopy() {
        scannedLink.select();
        document.execCommand('copy');
        
        // Visual feedback
        const copyButton = document.querySelector('.action-buttons button:first-child');
        const originalText = copyButton.innerHTML;
        copyButton.innerHTML = '<i class="fas fa-check"></i> Copied!';
        
        setTimeout(() => {
            copyButton.innerHTML = originalText;
        }, 2000);
    }
}

// Function to visit the scanned link
function visitScannedLink() {
    const scannedLink = document.getElementById('scannedLink').value.trim();
    
    if (!scannedLink) {
        alert('No link to visit!');
        return;
    }
    
    // Check if the link has a protocol, if not add https://
    let url = scannedLink;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }
    
    // Open the link in a new tab
    window.open(url, '_blank');
}