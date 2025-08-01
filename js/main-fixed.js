// Version corrigée du lecteur de Coran avec gestion CORS
console.log('🚀 Lecteur de Coran - Version corrigée');

// Variables globales
let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let scale = 1.0;
let isLoading = false;

// Éléments DOM
const canvas = document.getElementById('pdfCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const loadingMessage = document.getElementById('loadingMessage');

// Configuration PDF.js avec gestion d'erreur
function configurePDFJS() {
    try {
        if (typeof pdfjsLib === 'undefined') {
            throw new Error('PDF.js n\'est pas chargé');
        }
        
        // Configuration du worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        
        // Configuration pour éviter les problèmes CORS
        pdfjsLib.GlobalWorkerOptions.verbosity = pdfjsLib.VerbosityLevel.ERRORS;
        
        console.log('✅ PDF.js configuré, version:', pdfjsLib.version);
        return true;
    } catch (error) {
        console.error('❌ Erreur configuration PDF.js:', error);
        return false;
    }
}

function showMessage(html) {
    if (loadingMessage) {
        loadingMessage.innerHTML = html;
        loadingMessage.style.display = 'flex';
    }
    if (canvas) {
        canvas.style.display = 'none';
    }
}

function hideMessage() {
    if (loadingMessage) {
        loadingMessage.style.display = 'none';
    }
    if (canvas) {
        canvas.style.display = 'block';
    }
}

async function loadPDFWithFetch() {
    try {
        console.log('📥 Chargement du PDF avec fetch...');
        
        // Utiliser fetch pour charger le PDF comme ArrayBuffer
        const response = await fetch('quranFR.pdf', {
            method: 'GET',
            headers: {
                'Accept': 'application/pdf,*/*'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        console.log('✅ Réponse reçue, taille:', response.headers.get('content-length'));
        
        const arrayBuffer = await response.arrayBuffer();
        console.log('✅ ArrayBuffer créé, taille:', arrayBuffer.byteLength);
        
        // Charger avec PDF.js
        const loadingTask = pdfjsLib.getDocument({
            data: arrayBuffer,
            verbosity: pdfjsLib.VerbosityLevel.ERRORS
        });
        
        // Gestion du progrès
        loadingTask.onProgress = (progress) => {
            if (progress.total > 0) {
                const percent = Math.round((progress.loaded / progress.total) * 100);
                showMessage(`<div class="spinner"></div><p>Chargement du Coran... ${percent}%</p>`);
            }
        };
        
        pdfDoc = await loadingTask.promise;
        totalPages = pdfDoc.numPages;
        
        console.log(`✅ PDF chargé avec succès - ${totalPages} pages`);
        return true;
        
    } catch (error) {
        console.error('❌ Erreur chargement avec fetch:', error);
        throw error;
    }
}

async function loadPDF() {
    if (isLoading) return;
    
    try {
        isLoading = true;
        showMessage('<div class="spinner"></div><p>Initialisation...</p>');
        
        // Vérifier PDF.js
        if (!configurePDFJS()) {
            throw new Error('PDF.js n\'est pas disponible');
        }
        
        // Charger le PDF
        await loadPDFWithFetch();
        
        // Mettre à jour l'interface
        updatePageInfo();
        const pageInput = document.getElementById('pageInput');
        if (pageInput) pageInput.max = totalPages;
        
        // Rendre la première page
        await renderPage();
        hideMessage();
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        showMessage(`
            <div style="color: #e74c3c; text-align: center;">
                <h3>❌ Erreur</h3>
                <p>Impossible de charger le Coran</p>
                <p style="font-size: 0.9em; color: #666; margin: 10px 0;">${error.message}</p>
                <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Actualiser la page
                </button>
                <br><br>
                <details style="text-align: left; max-width: 400px; margin: 0 auto;">
                    <summary style="cursor: pointer; color: #666;">Détails techniques</summary>
                    <pre style="font-size: 0.8em; background: #f5f5f5; padding: 10px; border-radius: 4px; overflow: auto;">${error.stack || error.message}</pre>
                </details>
            </div>
        `);
    } finally {
        isLoading = false;
    }
}

async function renderPage() {
    if (!pdfDoc || !canvas || !ctx || isLoading) return;
    
    try {
        console.log(`🎨 Rendu page ${currentPage}`);
        
        const page = await pdfDoc.getPage(currentPage);
        const viewport = page.getViewport({ scale: 1 });
        
        // Calculer l'échelle optimale
        const container = canvas.parentElement;
        const maxWidth = container.clientWidth - 40;
        const maxHeight = window.innerHeight * 0.7;
        
        const scaleX = maxWidth / viewport.width;
        const scaleY = maxHeight / viewport.height;
        const autoScale = Math.min(scaleX, scaleY, 1.5);
        
        const finalScale = scale * autoScale;
        const scaledViewport = page.getViewport({ scale: finalScale });
        
        // Configurer le canvas
        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        canvas.style.width = scaledViewport.width + 'px';
        canvas.style.height = scaledViewport.height + 'px';
        
        // Effacer et rendre
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const renderContext = {
            canvasContext: ctx,
            viewport: scaledViewport
        };
        
        await page.render(renderContext).promise;
        
        console.log(`✅ Page ${currentPage} rendue`);
        updateControls();
        
    } catch (error) {
        console.error('❌ Erreur rendu:', error);
        showMessage(`
            <div style="color: #e74c3c; text-align: center;">
                <h3>❌ Erreur de rendu</h3>
                <p>Impossible d'afficher la page ${currentPage}</p>
                <p style="font-size: 0.9em; color: #666;">${error.message}</p>
            </div>
        `);
    }
}

function updatePageInfo() {
    const pageInfo = document.getElementById('pageInfo');
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} sur ${totalPages}`;
    }
    
    const pageInput = document.getElementById('pageInput');
    if (pageInput) {
        pageInput.value = currentPage;
    }
}

function updateControls() {
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const zoomLevel = document.getElementById('zoomLevel');
    
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    if (zoomLevel) zoomLevel.textContent = Math.round(scale * 100) + '%';
    
    updatePageInfo();
}

// Fonctions de navigation
async function previousPage() {
    if (currentPage > 1 && !isLoading) {
        currentPage--;
        await renderPage();
    }
}

async function nextPage() {
    if (currentPage < totalPages && !isLoading) {
        currentPage++;
        await renderPage();
    }
}

async function goToPage() {
    const pageInput = document.getElementById('pageInput');
    if (!pageInput || isLoading) return;
    
    const pageNum = parseInt(pageInput.value);
    if (pageNum >= 1 && pageNum <= totalPages && pageNum !== currentPage) {
        currentPage = pageNum;
        await renderPage();
    }
}

async function zoomIn() {
    if (scale < 3.0 && !isLoading) {
        scale += 0.25;
        await renderPage();
    }
}

async function zoomOut() {
    if (scale > 0.5 && !isLoading) {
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
    
    // Vérifier les éléments essentiels
    if (!canvas) {
        console.error('❌ Canvas non trouvé');
        showMessage('<div style="color: #e74c3c;">❌ Erreur: Canvas non trouvé</div>');
        return;
    }
    
    // Attendre que PDF.js soit complètement chargé
    setTimeout(() => {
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
        
        // Navigation clavier
        document.onkeydown = (e) => {
            if (e.target.tagName === 'INPUT' || isLoading) return;
            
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
        
        // Charger le PDF
        loadPDF();
        
    }, 1000); // Attendre 1 seconde
});

// Gestion des erreurs globales
window.onerror = (msg, url, line, col, error) => {
    console.error('❌ Erreur globale:', msg, error);
};

window.onunhandledrejection = (e) => {
    console.error('❌ Promise rejetée:', e.reason);
};
