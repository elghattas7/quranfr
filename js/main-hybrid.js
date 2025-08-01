// Lecteur hybride : méthodes natives + PDF.js en fallback
console.log('🚀 Lecteur de Coran - Version hybride');

let currentMethod = 'native';
let pdfDoc = null;
let currentPage = 1;
let totalPages = 1235; // Valeur par défaut
let scale = 1.0;

// Éléments DOM
const loadingMessage = document.getElementById('loadingMessage');
const pdfEmbed = document.getElementById('pdfEmbed');
const pdfObject = document.getElementById('pdfObject');
const pdfIframe = document.getElementById('pdfIframe');
const pdfFallback = document.getElementById('pdfFallback');
const pdfCanvas = document.getElementById('pdfCanvas');

function showLoading(show, message = 'Chargement du Coran...') {
    if (loadingMessage) {
        if (show) {
            loadingMessage.innerHTML = `<div class="spinner"></div><p>${message}</p>`;
            loadingMessage.style.display = 'flex';
        } else {
            loadingMessage.style.display = 'none';
        }
    }
}

function hideAllViewers() {
    if (pdfEmbed) pdfEmbed.style.display = 'none';
    if (pdfObject) pdfObject.style.display = 'none';
    if (pdfIframe) pdfIframe.style.display = 'none';
    if (pdfFallback) pdfFallback.style.display = 'none';
    if (pdfCanvas) pdfCanvas.style.display = 'none';
}

function showViewer(element) {
    hideAllViewers();
    if (element) {
        element.style.display = 'block';
    }
}

async function testPDFAccess() {
    try {
        console.log('🧪 Test d\'accès au PDF...');
        const response = await fetch('quranFR.pdf', { method: 'HEAD' });
        
        if (response.ok) {
            const size = response.headers.get('content-length');
            console.log(`✅ PDF accessible - Taille: ${size} bytes`);
            return true;
        } else {
            console.log(`❌ PDF non accessible - ${response.status}`);
            return false;
        }
    } catch (error) {
        console.log(`❌ Erreur d'accès au PDF:`, error);
        return false;
    }
}

function tryNativeEmbed() {
    return new Promise((resolve) => {
        console.log('📖 Essai avec embed...');
        
        if (!pdfEmbed) {
            resolve(false);
            return;
        }
        
        // Configurer l'embed
        pdfEmbed.src = 'quranFR.pdf';
        showViewer(pdfEmbed);
        
        // Tester après un délai
        setTimeout(() => {
            if (pdfEmbed.offsetHeight > 100) {
                console.log('✅ Embed fonctionne');
                currentMethod = 'embed';
                resolve(true);
            } else {
                console.log('❌ Embed ne fonctionne pas');
                resolve(false);
            }
        }, 2000);
    });
}

function tryNativeObject() {
    return new Promise((resolve) => {
        console.log('📄 Essai avec object...');
        
        if (!pdfObject) {
            resolve(false);
            return;
        }
        
        showViewer(pdfObject);
        
        setTimeout(() => {
            if (pdfObject.offsetHeight > 100) {
                console.log('✅ Object fonctionne');
                currentMethod = 'object';
                resolve(true);
            } else {
                console.log('❌ Object ne fonctionne pas');
                resolve(false);
            }
        }, 2000);
    });
}

function tryNativeIframe() {
    return new Promise((resolve) => {
        console.log('🖼️ Essai avec iframe...');
        
        if (!pdfIframe) {
            resolve(false);
            return;
        }
        
        showViewer(pdfIframe);
        
        setTimeout(() => {
            console.log('⚠️ Iframe utilisé (fonctionnalités limitées)');
            currentMethod = 'iframe';
            resolve(true);
        }, 1000);
    });
}

async function tryPDFJS() {
    try {
        console.log('🔧 Essai avec PDF.js...');
        
        if (typeof pdfjsLib === 'undefined') {
            console.log('❌ PDF.js non disponible');
            return false;
        }
        
        // Configuration PDF.js
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        
        // Charger le PDF
        const response = await fetch('quranFR.pdf');
        const arrayBuffer = await response.arrayBuffer();
        
        const loadingTask = pdfjsLib.getDocument(arrayBuffer);
        pdfDoc = await loadingTask.promise;
        totalPages = pdfDoc.numPages;
        
        // Afficher avec canvas
        showViewer(pdfCanvas);
        await renderPage();
        
        console.log(`✅ PDF.js fonctionne - ${totalPages} pages`);
        currentMethod = 'pdfjs';
        return true;
        
    } catch (error) {
        console.log('❌ PDF.js ne fonctionne pas:', error);
        return false;
    }
}

async function renderPage() {
    if (!pdfDoc || !pdfCanvas) return;
    
    try {
        const page = await pdfDoc.getPage(currentPage);
        const viewport = page.getViewport({ scale: 1 });
        
        const container = pdfCanvas.parentElement;
        const maxWidth = container.clientWidth - 40;
        const autoScale = Math.min(maxWidth / viewport.width, 1.5);
        const finalScale = scale * autoScale;
        
        const scaledViewport = page.getViewport({ scale: finalScale });
        
        pdfCanvas.width = scaledViewport.width;
        pdfCanvas.height = scaledViewport.height;
        pdfCanvas.style.width = scaledViewport.width + 'px';
        pdfCanvas.style.height = scaledViewport.height + 'px';
        
        const ctx = pdfCanvas.getContext('2d');
        ctx.clearRect(0, 0, pdfCanvas.width, pdfCanvas.height);
        
        await page.render({
            canvasContext: ctx,
            viewport: scaledViewport
        }).promise;
        
        updateControls();
        
    } catch (error) {
        console.error('❌ Erreur rendu:', error);
    }
}

function showFallback() {
    console.log('📋 Affichage du fallback');
    showViewer(pdfFallback);
    currentMethod = 'fallback';
}

async function initializePDFReader() {
    try {
        showLoading(true, 'Initialisation du lecteur...');
        
        // Vérifier l'accès au PDF
        const pdfAccessible = await testPDFAccess();
        if (!pdfAccessible) {
            throw new Error('PDF non accessible');
        }
        
        showLoading(true, 'Test des méthodes d\'affichage...');
        
        // Essayer les méthodes dans l'ordre de préférence
        const embedWorks = await tryNativeEmbed();
        if (embedWorks) {
            showLoading(false);
            updatePageInfo();
            return;
        }
        
        const objectWorks = await tryNativeObject();
        if (objectWorks) {
            showLoading(false);
            updatePageInfo();
            return;
        }
        
        const iframeWorks = await tryNativeIframe();
        if (iframeWorks) {
            showLoading(false);
            updatePageInfo();
            return;
        }
        
        // En dernier recours, essayer PDF.js
        showLoading(true, 'Chargement avec PDF.js...');
        const pdfjsWorks = await tryPDFJS();
        if (pdfjsWorks) {
            showLoading(false);
            updatePageInfo();
            return;
        }
        
        // Si rien ne fonctionne, afficher le fallback
        showLoading(false);
        showFallback();
        updatePageInfo();
        
    } catch (error) {
        console.error('❌ Erreur initialisation:', error);
        showLoading(false);
        showFallback();
    }
}

function updatePageInfo() {
    const pageInfo = document.getElementById('pageInfo');
    if (pageInfo) {
        if (currentMethod === 'pdfjs') {
            pageInfo.textContent = `Page ${currentPage} sur ${totalPages}`;
        } else {
            pageInfo.textContent = `Coran complet (${totalPages} pages)`;
        }
    }
    
    const pageInput = document.getElementById('pageInput');
    if (pageInput) {
        pageInput.value = currentPage;
        pageInput.max = totalPages;
    }
}

function updateControls() {
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const zoomLevel = document.getElementById('zoomLevel');
    
    // Les contrôles ne fonctionnent qu'avec PDF.js
    const controlsEnabled = (currentMethod === 'pdfjs');
    
    if (prevBtn) {
        prevBtn.disabled = !controlsEnabled || currentPage <= 1;
        if (!controlsEnabled) prevBtn.title = 'Navigation disponible uniquement avec PDF.js';
    }
    
    if (nextBtn) {
        nextBtn.disabled = !controlsEnabled || currentPage >= totalPages;
        if (!controlsEnabled) nextBtn.title = 'Navigation disponible uniquement avec PDF.js';
    }
    
    if (zoomLevel) {
        zoomLevel.textContent = controlsEnabled ? Math.round(scale * 100) + '%' : 'Auto';
    }
    
    updatePageInfo();
}

// Fonctions de navigation (uniquement pour PDF.js)
async function previousPage() {
    if (currentMethod === 'pdfjs' && currentPage > 1) {
        currentPage--;
        await renderPage();
    }
}

async function nextPage() {
    if (currentMethod === 'pdfjs' && currentPage < totalPages) {
        currentPage++;
        await renderPage();
    }
}

async function goToPage() {
    if (currentMethod !== 'pdfjs') return;
    
    const pageInput = document.getElementById('pageInput');
    if (!pageInput) return;
    
    const pageNum = parseInt(pageInput.value);
    if (pageNum >= 1 && pageNum <= totalPages && pageNum !== currentPage) {
        currentPage = pageNum;
        await renderPage();
    }
}

async function zoomIn() {
    if (currentMethod === 'pdfjs' && scale < 3.0) {
        scale += 0.25;
        await renderPage();
    }
}

async function zoomOut() {
    if (currentMethod === 'pdfjs' && scale > 0.5) {
        scale -= 0.25;
        await renderPage();
    }
}

function toggleFullscreen() {
    const pdfContainer = document.querySelector('.pdf-container');
    if (!pdfContainer) return;
    
    if (!document.fullscreenElement) {
        pdfContainer.requestFullscreen().catch(console.error);
    } else {
        document.exitFullscreen();
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 DOM chargé');
    
    // Configurer les événements
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const pageInput = document.getElementById('pageInput');
    const goToPageBtn = document.getElementById('goToPage');
    const zoomInBtn = document.getElementById('zoomIn');
    const zoomOutBtn = document.getElementById('zoomOut');
    const fullscreenBtn = document.getElementById('fullscreen');
    const startReadingBtn = document.getElementById('startReading');
    
    if (prevBtn) prevBtn.onclick = previousPage;
    if (nextBtn) nextBtn.onclick = nextPage;
    if (goToPageBtn) goToPageBtn.onclick = goToPage;
    if (pageInput) pageInput.onkeypress = (e) => e.key === 'Enter' && goToPage();
    if (zoomInBtn) zoomInBtn.onclick = zoomIn;
    if (zoomOutBtn) zoomOutBtn.onclick = zoomOut;
    if (fullscreenBtn) fullscreenBtn.onclick = toggleFullscreen;
    
    if (startReadingBtn) {
        startReadingBtn.onclick = () => {
            const lectureSection = document.getElementById('lecture');
            if (lectureSection) {
                lectureSection.scrollIntoView({ behavior: 'smooth' });
            }
        };
    }
    
    // Navigation clavier (uniquement pour PDF.js)
    document.onkeydown = (e) => {
        if (e.target.tagName === 'INPUT' || currentMethod !== 'pdfjs') return;
        
        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                previousPage();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                nextPage();
                break;
            case '+':
            case '=':
                e.preventDefault();
                zoomIn();
                break;
            case '-':
                e.preventDefault();
                zoomOut();
                break;
        }
    };
    
    console.log('✅ Événements configurés');
    
    // Initialiser le lecteur
    setTimeout(initializePDFReader, 500);
});

// Gestion des erreurs
window.onerror = (msg, url, line, col, error) => {
    console.error('❌ Erreur globale:', msg, error);
};

window.onunhandledrejection = (e) => {
    console.error('❌ Promise rejetée:', e.reason);
};
