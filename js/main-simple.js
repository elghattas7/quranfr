// Version simplifiée et plus robuste du lecteur de Coran
console.log('🚀 Initialisation du lecteur de Coran (version simplifiée)');

// Configuration PDF.js avec gestion d'erreur
try {
    if (typeof pdfjsLib === 'undefined') {
        throw new Error('PDF.js n\'est pas chargé');
    }
    
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    console.log('✅ PDF.js configuré, version:', pdfjsLib.version);
} catch (error) {
    console.error('❌ Erreur configuration PDF.js:', error);
}

class SimpleCoranReader {
    constructor() {
        this.pdfDoc = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1.0;
        this.isLoading = false;
        
        // Éléments DOM
        this.canvas = document.getElementById('pdfCanvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.loadingMessage = document.getElementById('loadingMessage');
        
        if (!this.canvas || !this.ctx) {
            console.error('❌ Canvas non trouvé');
            return;
        }
        
        this.initializeControls();
        this.loadPDF();
    }
    
    initializeControls() {
        // Boutons de navigation
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const pageInput = document.getElementById('pageInput');
        const goToPageBtn = document.getElementById('goToPage');
        
        // Boutons de zoom
        const zoomInBtn = document.getElementById('zoomIn');
        const zoomOutBtn = document.getElementById('zoomOut');
        
        // Autres contrôles
        const fullscreenBtn = document.getElementById('fullscreen');
        const startReadingBtn = document.getElementById('startReading');
        
        // Event listeners avec vérification
        if (prevBtn) prevBtn.addEventListener('click', () => this.previousPage());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextPage());
        if (goToPageBtn) goToPageBtn.addEventListener('click', () => this.goToPage());
        if (pageInput) {
            pageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.goToPage();
            });
        }
        
        if (zoomInBtn) zoomInBtn.addEventListener('click', () => this.zoomIn());
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => this.zoomOut());
        if (fullscreenBtn) fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        if (startReadingBtn) {
            startReadingBtn.addEventListener('click', () => {
                const lectureSection = document.getElementById('lecture');
                if (lectureSection) {
                    lectureSection.scrollIntoView({ behavior: 'smooth' });
                }
            });
        }
        
        // Navigation clavier
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        console.log('✅ Contrôles initialisés');
    }
    
    async loadPDF() {
        try {
            this.showLoading(true, 'Chargement du Coran...');
            console.log('📖 Début du chargement du PDF');
            
            // Vérifier d'abord si le fichier existe
            const response = await fetch('./quranFR.pdf', { method: 'HEAD' });
            if (!response.ok) {
                throw new Error(`Fichier PDF non trouvé (${response.status})`);
            }
            
            console.log('✅ Fichier PDF trouvé');
            
            // Charger avec PDF.js
            const loadingTask = pdfjsLib.getDocument({
                url: './quranFR.pdf',
                verbosity: pdfjsLib.VerbosityLevel.ERRORS
            });
            
            // Gestion du progrès de chargement
            loadingTask.onProgress = (progress) => {
                if (progress.total > 0) {
                    const percent = Math.round((progress.loaded / progress.total) * 100);
                    this.showLoading(true, `Chargement du Coran... ${percent}%`);
                }
            };
            
            this.pdfDoc = await loadingTask.promise;
            this.totalPages = this.pdfDoc.numPages;
            
            console.log(`✅ PDF chargé avec succès - ${this.totalPages} pages`);
            
            this.updatePageInfo();
            this.updatePageInputMax();
            await this.renderPage();
            this.showLoading(false);
            
        } catch (error) {
            console.error('❌ Erreur chargement PDF:', error);
            this.showError(`Erreur lors du chargement du Coran: ${error.message}`);
        }
    }
    
    async renderPage() {
        if (!this.pdfDoc || this.isLoading) {
            console.log('⏸️ Rendu annulé - PDF non chargé ou en cours de chargement');
            return;
        }
        
        try {
            this.isLoading = true;
            console.log(`🎨 Rendu de la page ${this.currentPage}`);
            
            const page = await this.pdfDoc.getPage(this.currentPage);
            const viewport = page.getViewport({ scale: 1 });
            
            // Calculer l'échelle optimale
            const container = this.canvas.parentElement;
            const containerWidth = container.clientWidth - 40; // marge
            const maxScale = 2.0;
            const minScale = 0.5;
            
            let autoScale = Math.min(containerWidth / viewport.width, maxScale);
            autoScale = Math.max(autoScale, minScale);
            
            const finalScale = this.scale * autoScale;
            const scaledViewport = page.getViewport({ scale: finalScale });
            
            // Configurer le canvas
            this.canvas.width = scaledViewport.width;
            this.canvas.height = scaledViewport.height;
            this.canvas.style.width = scaledViewport.width + 'px';
            this.canvas.style.height = scaledViewport.height + 'px';
            
            // Effacer le canvas
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Rendu
            const renderContext = {
                canvasContext: this.ctx,
                viewport: scaledViewport
            };
            
            await page.render(renderContext).promise;
            
            console.log(`✅ Page ${this.currentPage} rendue`);
            this.updateControls();
            
        } catch (error) {
            console.error('❌ Erreur rendu page:', error);
            this.showError(`Erreur lors de l'affichage de la page ${this.currentPage}: ${error.message}`);
        } finally {
            this.isLoading = false;
        }
    }
    
    updatePageInfo() {
        const pageInfo = document.getElementById('pageInfo');
        if (pageInfo) {
            pageInfo.textContent = `Page ${this.currentPage} sur ${this.totalPages}`;
        }
        
        const pageInput = document.getElementById('pageInput');
        if (pageInput) {
            pageInput.value = this.currentPage;
        }
    }
    
    updatePageInputMax() {
        const pageInput = document.getElementById('pageInput');
        if (pageInput) {
            pageInput.max = this.totalPages;
        }
    }
    
    updateControls() {
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const zoomLevel = document.getElementById('zoomLevel');
        
        if (prevBtn) prevBtn.disabled = this.currentPage <= 1;
        if (nextBtn) nextBtn.disabled = this.currentPage >= this.totalPages;
        if (zoomLevel) zoomLevel.textContent = Math.round(this.scale * 100) + '%';
        
        this.updatePageInfo();
    }
    
    async previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            await this.renderPage();
        }
    }
    
    async nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            await this.renderPage();
        }
    }
    
    async goToPage() {
        const pageInput = document.getElementById('pageInput');
        if (!pageInput) return;
        
        const pageNum = parseInt(pageInput.value);
        if (pageNum >= 1 && pageNum <= this.totalPages && pageNum !== this.currentPage) {
            this.currentPage = pageNum;
            await this.renderPage();
        }
    }
    
    async zoomIn() {
        if (this.scale < 3.0) {
            this.scale += 0.25;
            await this.renderPage();
        }
    }
    
    async zoomOut() {
        if (this.scale > 0.5) {
            this.scale -= 0.25;
            await this.renderPage();
        }
    }
    
    toggleFullscreen() {
        const pdfContainer = document.querySelector('.pdf-container');
        if (!pdfContainer) return;
        
        if (!document.fullscreenElement) {
            pdfContainer.requestFullscreen().catch(err => {
                console.error('Erreur plein écran:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                this.previousPage();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                this.nextPage();
                break;
            case '+':
            case '=':
                e.preventDefault();
                this.zoomIn();
                break;
            case '-':
                e.preventDefault();
                this.zoomOut();
                break;
        }
    }
    
    showLoading(show, message = 'Chargement...') {
        if (this.loadingMessage) {
            if (show) {
                this.loadingMessage.innerHTML = `
                    <div class="spinner"></div>
                    <p>${message}</p>
                `;
                this.loadingMessage.style.display = 'flex';
            } else {
                this.loadingMessage.style.display = 'none';
            }
        }
        
        if (this.canvas) {
            this.canvas.style.display = show ? 'none' : 'block';
        }
    }
    
    showError(message) {
        if (this.loadingMessage) {
            this.loadingMessage.innerHTML = `
                <div style="color: #e74c3c; text-align: center;">
                    <h3>❌ Erreur</h3>
                    <p>${message}</p>
                    <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        Actualiser la page
                    </button>
                </div>
            `;
            this.loadingMessage.style.display = 'flex';
        }
        
        if (this.canvas) {
            this.canvas.style.display = 'none';
        }
    }
}

// Initialisation avec gestion d'erreur
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('🎯 DOM chargé, initialisation du lecteur...');
        new SimpleCoranReader();
    } catch (error) {
        console.error('❌ Erreur initialisation:', error);
    }
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('❌ Erreur globale:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('❌ Promise rejetée:', e.reason);
});
