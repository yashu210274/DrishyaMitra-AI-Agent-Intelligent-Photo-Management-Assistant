/* ==========================================
   PhotoVault AI — Application Logic
   ES6+ Vanilla JavaScript
   ========================================== */

'use strict';

// ==========================================
// STATE MANAGEMENT
// ==========================================
const STATE = {
    photos: [],
    filteredPhotos: [],
    currentFilter: 'all',
    currentLayout: 'grid',
    selectedPhotoIndex: null,
    albums: [],
    settings: {
        openaiKey: '',
        googleKey: '',
        defaultModel: 'GPT-4o Vision',
        storageProvider: 'Amazon S3',
        backendUrl: 'http://localhost:8000',
        similarityThreshold: 0.7
    }
};

// ==========================================
// SAMPLE DATA — Simulates backend responses
// ==========================================
const SAMPLE_PHOTOS = [
    {
        id: 'p001',
        src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=70',
        title: 'Misty Mountain Summit at Golden Hour',
        description: 'A breathtaking panoramic view of snow-capped mountain peaks bathed in warm golden light at sunset. Low-lying clouds fill the valleys below, creating a dramatic layered effect. The foreground shows rugged rocky terrain with patches of alpine vegetation.',
        tags: ['mountain', 'landscape', 'sunset', 'golden hour', 'alpine', 'panorama', 'snow'],
        googleLabels: ['Mountain', 'Sky', 'Cloud', 'Landscape', 'Nature', 'Mountainous landforms'],
        category: 'nature',
        date: '2026-01-15',
        size: '4.2 MB',
        dimensions: '4096 × 2730',
        similarity: 0.95,
        clipEmbedding: [0.23, 0.45, 0.12, 0.67],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p002',
        src: 'https://images.unsplash.com/photo-1518098268026-4e89f1a2cd8e?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1518098268026-4e89f1a2cd8e?w=400&q=70',
        title: 'Woman Portrait with Soft Bokeh',
        description: 'A close-up portrait of a young woman with dark hair, captured in soft natural light. The shallow depth of field creates a beautiful bokeh background of blurred green foliage. She has a contemplative expression with subtle natural makeup.',
        tags: ['portrait', 'person', 'bokeh', 'natural light', 'photography', 'woman'],
        googleLabels: ['Face', 'Hair', 'Person', 'Portrait', 'Photography', 'Beauty'],
        category: 'people',
        date: '2026-01-22',
        size: '3.8 MB',
        dimensions: '3024 × 4032',
        similarity: 0.88,
        clipEmbedding: [0.54, 0.21, 0.73, 0.14],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p003',
        src: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&q=70',
        title: 'Urban Skyline at Night — Chicago',
        description: 'A stunning nighttime cityscape of Chicago\'s iconic skyline reflecting on the calm waters of Lake Michigan. The buildings are brilliantly lit against a deep blue twilight sky, creating mirror-like reflections in the water below.',
        tags: ['city', 'skyline', 'night', 'reflection', 'architecture', 'urban', 'lights'],
        googleLabels: ['City', 'Architecture', 'Building', 'Night', 'Reflection', 'Skyline', 'Urban area'],
        category: 'city',
        date: '2026-01-28',
        size: '5.1 MB',
        dimensions: '5472 × 3648',
        similarity: 0.92,
        clipEmbedding: [0.33, 0.58, 0.21, 0.44],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p004',
        src: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&q=70',
        title: 'Two Golden Retrievers Playing in Park',
        description: 'Two energetic golden retriever dogs captured mid-play on a sunny afternoon in a grassy park. They are both in motion with ears flopping and tongues out, expressions full of joy. Soft background with dappled sunlight through trees.',
        tags: ['dog', 'animals', 'golden retriever', 'park', 'play', 'cute', 'pets'],
        googleLabels: ['Dog', 'Animal', 'Pet', 'Retriever', 'Grass', 'Play', 'Nature'],
        category: 'animals',
        date: '2026-02-03',
        size: '3.2 MB',
        dimensions: '4000 × 2667',
        similarity: 0.81,
        clipEmbedding: [0.61, 0.34, 0.52, 0.28],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p005',
        src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=70',
        title: 'Artisan Pizza with Fresh Basil',
        description: 'A beautifully prepared Neapolitan pizza fresh from a wood-fired oven, topped with vibrant red tomato sauce, fresh mozzarella, and bright green basil leaves. Slight char marks on the thin crust give it authentic character. Studio-lit food photography.',
        tags: ['food', 'pizza', 'italian', 'cooking', 'restaurant', 'culinary', 'fresh'],
        googleLabels: ['Food', 'Pizza', 'Italian food', 'Cuisine', 'Dish', 'Meal', 'Ingredient'],
        category: 'food',
        date: '2026-02-07',
        size: '2.9 MB',
        dimensions: '3840 × 2560',
        similarity: 0.79,
        clipEmbedding: [0.42, 0.76, 0.33, 0.57],
        model: 'BLIP-2'
    },
    {
        id: 'p006',
        src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&q=70',
        title: 'Ancient Forest with Morning Light Rays',
        description: 'A mystical ancient forest scene with towering old-growth trees and shafts of warm morning sunlight piercing through the canopy. A moss-covered path leads into the depths of the forest. The light creates a magical, almost ethereal atmosphere.',
        tags: ['forest', 'nature', 'trees', 'morning', 'light rays', 'mystical', 'path'],
        googleLabels: ['Forest', 'Tree', 'Nature', 'Woodland', 'Light', 'Plant', 'Biome'],
        category: 'nature',
        date: '2026-02-10',
        size: '4.7 MB',
        dimensions: '5000 × 3333',
        similarity: 0.94,
        clipEmbedding: [0.28, 0.51, 0.63, 0.18],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p007',
        src: 'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=400&q=70',
        title: 'Sushi Platter — Chef\'s Omakase',
        description: 'An exquisite sushi platter featuring an omakase selection with premium cuts including bluefin tuna, yellowtail, and sea urchin. Served on a dark slate board with wasabi, pickled ginger, and a light soy sauce pool. Professionally lit.',
        tags: ['sushi', 'japanese', 'food', 'omakase', 'seafood', 'fine dining', 'cuisine'],
        googleLabels: ['Sushi', 'Food', 'Japanese cuisine', 'Seafood', 'Dish', 'Ingredient'],
        category: 'food',
        date: '2026-02-12',
        size: '3.4 MB',
        dimensions: '4096 × 2730',
        similarity: 0.76,
        clipEmbedding: [0.48, 0.69, 0.25, 0.61],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p008',
        src: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&q=70',
        title: 'Fashion Portrait — Studio Lighting',
        description: 'A high-fashion portrait of a woman in an elegant black dress against a seamless white studio background. Professional three-point lighting creates perfect skin tones and highlights her confident posture. Hair and makeup are editorial-quality.',
        tags: ['fashion', 'portrait', 'studio', 'model', 'photography', 'elegant', 'woman'],
        googleLabels: ['Fashion', 'Person', 'Model', 'Portrait', 'Photography', 'Clothing', 'Studio'],
        category: 'people',
        date: '2026-02-14',
        size: '5.6 MB',
        dimensions: '5472 × 8208',
        similarity: 0.87,
        clipEmbedding: [0.59, 0.28, 0.71, 0.12],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p009',
        src: 'https://images.unsplash.com/photo-1530841377377-3ff06c0ca713?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1530841377377-3ff06c0ca713?w=400&q=70',
        title: 'Macro Butterfly on Purple Flower',
        description: 'An exceptional macro photograph of an orange and black monarch butterfly perched on a vibrant purple coneflower. The extreme close-up reveals intricate wing patterns and fine antennae detail. Soft green bokeh background.',
        tags: ['butterfly', 'macro', 'nature', 'flower', 'insect', 'wildlife', 'color'],
        googleLabels: ['Butterfly', 'Insect', 'Flower', 'Nature', 'Macro photography', 'Wildlife'],
        category: 'animals',
        date: '2026-02-16',
        size: '4.0 MB',
        dimensions: '4096 × 2730',
        similarity: 0.83,
        clipEmbedding: [0.36, 0.55, 0.44, 0.37],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p010',
        src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&q=70',
        title: 'Tokyo Neon Streets — Rain at Night',
        description: 'A vibrant wet-street night scene in Tokyo with neon signs in Japanese reflecting on the rain-soaked pavement. Pedestrians with umbrellas move as blurred streaks through the colorful light. A classic cyberpunk urban aesthetic.',
        tags: ['tokyo', 'neon', 'rain', 'night', 'japan', 'urban', 'reflection', 'city'],
        googleLabels: ['City', 'Night', 'Neon', 'Urban', 'Street', 'Japan', 'Building'],
        category: 'city',
        date: '2026-02-18',
        size: '4.5 MB',
        dimensions: '4000 × 6000',
        similarity: 0.91,
        clipEmbedding: [0.31, 0.62, 0.19, 0.53],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p011',
        src: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=70',
        title: 'Aerial View of Green Valley',
        description: 'A stunning aerial drone shot of a lush green valley with winding rivers and dense forest. Rolling hills create a patchwork of different shades of green under a partly cloudy sky. A small rural village is visible in the valley.',
        tags: ['aerial', 'valley', 'drone', 'landscape', 'green', 'river', 'nature'],
        googleLabels: ['Aerial photography', 'Landscape', 'Valley', 'River', 'Nature', 'Green'],
        category: 'nature',
        date: '2026-02-20',
        size: '6.2 MB',
        dimensions: '5472 × 3648',
        similarity: 0.89,
        clipEmbedding: [0.19, 0.47, 0.58, 0.22],
        model: 'GPT-4o Vision'
    },
    {
        id: 'p012',
        src: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80',
        thumb: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=400&q=70',
        title: 'Colorful Hot Air Balloons at Dawn',
        description: 'A spectacular scene of dozens of colorful hot air balloons floating over the Cappadocia landscape at dawn. The rocky fairy chimneys of the valley are bathed in warm morning light as the balloons rise into the clear blue sky.',
        tags: ['balloon', 'cappadocia', 'travel', 'aerial', 'colorful', 'dawn', 'turkey'],
        googleLabels: ['Hot air balloon', 'Sky', 'Travel', 'Nature', 'Landscape', 'Aerial'],
        category: 'nature',
        date: '2026-02-19',
        size: '5.8 MB',
        dimensions: '6000 × 4000',
        similarity: 0.86,
        clipEmbedding: [0.43, 0.38, 0.67, 0.29],
        model: 'BLIP-2'
    }
];

const ALBUMS_DATA = [
    { id: 'a001', name: 'Mountain Adventures', count: 24, tag: 'AI: Landscape', photos: ['p001', 'p006', 'p011', 'p012'] },
    { id: 'a002', name: 'City Nights', count: 18, tag: 'AI: Urban', photos: ['p003', 'p010'] },
    { id: 'a003', name: 'Food & Cuisine', count: 31, tag: 'AI: Food', photos: ['p005', 'p007'] },
    { id: 'a004', name: 'Wildlife & Nature', count: 45, tag: 'AI: Animals', photos: ['p004', 'p009'] },
    { id: 'a005', name: 'Portrait Studio', count: 12, tag: 'AI: People', photos: ['p002', 'p008'] },
    { id: 'a006', name: 'Travel Memories', count: 67, tag: 'AI: Travel', photos: ['p012', 'p010', 'p003'] }
];

// ==========================================
// NEURAL CANVAS ANIMATION
// ==========================================
function initNeuralCanvas() {
    const canvas = document.getElementById('neuralCanvas');
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let animFrame;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function createNodes() {
        nodes = [];
        const count = Math.floor((canvas.width * canvas.height) / 18000);
        for (let i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                radius: Math.random() * 2 + 1,
                alpha: Math.random() * 0.6 + 0.2
            });
        }
    }

    function drawFrame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update positions
        nodes.forEach(n => {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
            if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
        });

        // Draw connections
        const maxDist = 130;
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * 0.18;
                    const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
                    grad.addColorStop(0, `rgba(168, 85, 247, ${alpha})`);
                    grad.addColorStop(1, `rgba(6, 182, 212, ${alpha})`);
                    ctx.beginPath();
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 0.6;
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }
        }

        // Draw nodes
        nodes.forEach(n => {
            ctx.beginPath();
            const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius * 2.5);
            grad.addColorStop(0, `rgba(168, 85, 247, ${n.alpha})`);
            grad.addColorStop(1, `rgba(168, 85, 247, 0)`);
            ctx.fillStyle = grad;
            ctx.arc(n.x, n.y, n.radius * 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        animFrame = requestAnimationFrame(drawFrame);
    }

    resize();
    createNodes();
    drawFrame();

    window.addEventListener('resize', () => {
        resize();
        createNodes();
    });
}

// ==========================================
// NAVIGATION
// ==========================================
function switchView(viewName, btn) {
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    if (btn) btn.classList.add('active');

    // Switch views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    // View-specific initialization
    if (viewName === 'gallery') renderPhotoGrid();
    if (viewName === 'albums') renderAlbums();
    if (viewName === 'analytics') renderAnalytics();
    if (viewName === 'similar') renderSimilarView();

    // Close mobile sidebar
    if (window.innerWidth <= 900) {
        document.getElementById('sidebar').classList.remove('open');
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ==========================================
// PHOTO GRID RENDERING
// ==========================================
function renderPhotoGrid() {
    const grid = document.getElementById('photoGrid');

    // Bug fix: filteredPhotos (header search) should only apply when active;
    // otherwise respect the category filter tab independently.
    let photos;
    if (STATE.filteredPhotos.length > 0) {
        // Header search is active — filter those results by current category too
        photos = STATE.currentFilter === 'all'
            ? STATE.filteredPhotos
            : STATE.filteredPhotos.filter(p => p.category === STATE.currentFilter);
    } else {
        photos = STATE.currentFilter === 'all'
            ? STATE.photos
            : STATE.photos.filter(p => p.category === STATE.currentFilter);
    }

    document.getElementById('photoCount').textContent = photos.length;

    if (photos.length === 0) {
        // Bug fix: preserve grid class before writing empty state
        grid.className = `photo-grid ${STATE.currentLayout === 'list' ? 'list-view' : ''}`;
        grid.innerHTML = `
      <div class="search-empty-state" style="grid-column:1/-1">
        <div class="empty-icon">📷</div>
        <h3>No photos in this category</h3>
        <p>Upload some photos or change the filter</p>
      </div>`;
        return;
    }

    // Bug fix: set className before writing innerHTML so layout is correct
    grid.className = `photo-grid ${STATE.currentLayout === 'list' ? 'list-view' : ''}`;

    grid.innerHTML = photos.map((photo, idx) => {
        // Store the photo id in a data attribute so the onclick index stays valid
        // even after STATE.photos is mutated (uploads/deletes)
        if (STATE.currentLayout === 'list') {
            return `
        <div class="photo-card" data-photoid="${photo.id}" onclick="openPhotoModalById(this.dataset.photoid)" style="animation-delay:${idx * 0.03}s">
          <img class="photo-card-img" src="${photo.thumb}" alt="${photo.title}" loading="lazy" />
          <div class="photo-card-info">
            <div class="photo-card-title">${photo.title}</div>
            <div class="photo-card-tags">
              ${photo.tags.slice(0, 3).map(t => `<span class="photo-tag">${t}</span>`).join('')}
            </div>
            <span class="photo-card-meta">${photo.date} • ${photo.size} • ${photo.dimensions}</span>
          </div>
          <span class="photo-card-badge">${photo.model}</span>
        </div>`;
        }
        return `
      <div class="photo-card" data-photoid="${photo.id}" onclick="openPhotoModalById(this.dataset.photoid)" style="animation-delay:${idx * 0.04}s">
        <img class="photo-card-img" src="${photo.thumb}" alt="${photo.title}" loading="lazy" />
        <div class="photo-card-overlay">
          <div class="photo-card-title">${photo.title}</div>
          <div class="photo-card-tags">
            ${photo.tags.slice(0, 3).map(t => `<span class="photo-tag">${t}</span>`).join('')}
          </div>
        </div>
        <span class="photo-card-badge">${photo.model}</span>
      </div>`;
    }).join('');
}

function filterPhotos(category, btn) {
    STATE.currentFilter = category;
    // Bug fix: only clear filteredPhotos if there's no active header search
    const headerQuery = document.getElementById('searchInput').value.trim();
    if (!headerQuery) STATE.filteredPhotos = [];
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderPhotoGrid();
}

function setLayout(layout, btn) {
    STATE.currentLayout = layout;
    document.querySelectorAll('.layout-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderPhotoGrid();
}

// ==========================================
// PHOTO MODAL
// ==========================================
let currentDisplayPhotos = [];

// Bug fix: new helper that looks up a photo by its stable ID string
// so onclick handlers in innerHTML templates are never stale
function openPhotoModalById(photoId) {
    const index = STATE.photos.findIndex(p => p.id === photoId);
    if (index === -1) return;
    currentDisplayPhotos = STATE.photos;
    openPhotoModal(index);
}

function openPhotoModal(index) {
    currentDisplayPhotos = STATE.photos;

    STATE.selectedPhotoIndex = index;
    const photo = currentDisplayPhotos[index];
    if (!photo) return;

    document.getElementById('modalImage').src = photo.src;
    document.getElementById('modalImage').alt = photo.title;
    document.getElementById('modalDescription').textContent = photo.description;

    // Tags
    const tagsEl = document.getElementById('modalTags');
    tagsEl.innerHTML = [
        ...photo.tags.map(t => `<span class="modal-tag">${t}</span>`),
        ...photo.googleLabels.slice(0, 4).map(t => `<span class="modal-tag google">👁️ ${t}</span>`)
    ].join('');

    // Metadata
    document.getElementById('modalMeta').innerHTML = `
    <div class="meta-row"><span class="meta-label">Date</span><span class="meta-val">${photo.date}</span></div>
    <div class="meta-row"><span class="meta-label">Size</span><span class="meta-val">${photo.size}</span></div>
    <div class="meta-row"><span class="meta-label">Dimensions</span><span class="meta-val">${photo.dimensions}</span></div>
    <div class="meta-row"><span class="meta-label">Category</span><span class="meta-val">${photo.category}</span></div>
    <div class="meta-row"><span class="meta-label">AI Model</span><span class="meta-val">${photo.model}</span></div>
    <div class="meta-row"><span class="meta-label">CLIP Score</span><span class="meta-val">${(photo.similarity * 100).toFixed(0)}%</span></div>
  `;

    // Similar photos — find by category
    // Bug fix: use data-photoid attribute instead of capturing p in template literal
    // (p is out of scope when the onclick fires)
    const similar = STATE.photos.filter(p => p.id !== photo.id && p.category === photo.category).slice(0, 6);
    document.getElementById('modalSimilar').innerHTML = similar.map(p => `
    <div class="modal-similar-item" data-photoid="${p.id}" onclick="openPhotoModalById(this.dataset.photoid)" title="${p.title}">
      <img src="${p.thumb}" alt="${p.title}" loading="lazy" />
    </div>
  `).join('') || '<p style="color:var(--text-muted);font-size:0.8rem">No similar photos found</p>';

    document.getElementById('photoModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('photoModal').classList.remove('active');
    document.body.style.overflow = '';
}

function closePhotoModal(e) {
    if (e.target === document.getElementById('photoModal')) closeModal();
}

function navigateModal(dir) {
    const newIndex = STATE.selectedPhotoIndex + dir;
    if (newIndex >= 0 && newIndex < currentDisplayPhotos.length) {
        openPhotoModal(newIndex);
    }
}

function downloadPhoto() {
    const photo = currentDisplayPhotos[STATE.selectedPhotoIndex];
    if (!photo) return;
    showToast('info', '⬇️', `Downloading "${photo.title}"...`);
    // Simulate download
    setTimeout(() => {
        const link = document.createElement('a');
        link.href = photo.src;
        link.download = photo.title.replace(/\s+/g, '_') + '.jpg';
        link.target = '_blank';
        link.click();
    }, 300);
}

function sharePhoto() {
    const photo = currentDisplayPhotos[STATE.selectedPhotoIndex];
    if (!photo) return;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(photo.src).then(() => {
            showToast('success', '🔗', 'Photo URL copied to clipboard!');
        });
    } else {
        showToast('info', '🔗', 'Share: ' + photo.src);
    }
}

function deletePhoto() {
    const photo = currentDisplayPhotos[STATE.selectedPhotoIndex];
    if (!photo) return;
    if (confirm(`Delete "${photo.title}"? This cannot be undone.`)) {
        STATE.photos = STATE.photos.filter(p => p.id !== photo.id);
        closeModal();
        renderPhotoGrid();
        showToast('success', '🗑️', 'Photo deleted successfully');
        updateStats();
    }
}

// ==========================================
// DRAG & DROP FILE UPLOAD
// ==========================================
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('dropzone').classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    document.getElementById('dropzone').classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    document.getElementById('dropzone').classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
        showToast('error', '❌', 'Please drop image files only');
        return;
    }
    processUploadedFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processUploadedFiles(files);
}

function processUploadedFiles(files) {
    const previewArea = document.getElementById('uploadPreviewArea');
    previewArea.innerHTML = '';

    files.forEach((file, idx) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.dataset.idx = idx;
            previewItem.innerHTML = `
        <img src="${e.target.result}" alt="${file.name}" />
        <div class="preview-item-info">${file.name}</div>
        <button class="preview-item-delete" onclick="removePreview(${idx})" title="Remove">×</button>
      `;
            previewArea.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });

    // Show AI pipeline simulation after a short delay
    if (files.length > 0) {
        setTimeout(() => simulateAIPipeline(files), 800);
    }
}

function removePreview(idx) {
    const item = document.querySelector(`.preview-item[data-idx="${idx}"]`);
    if (item) item.remove();
}

// ==========================================
// AI PROCESSING PIPELINE SIMULATION
// ==========================================
async function simulateAIPipeline(files) {
    const card = document.getElementById('aiPipelineCard');
    card.style.display = 'block';
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const steps = [
        { id: 'storage', delay: 1200, label: 'Uploaded to S3/Cloudinary' },
        { id: 'gpt', delay: 2800, label: 'GPT-4o description generated' },
        { id: 'labels', delay: 1800, label: 'Google Vision labels detected' },
        { id: 'clip', delay: 1500, label: 'CLIP embeddings created' },
        { id: 'db', delay: 900, label: 'Saved to PostgreSQL + pgvector' }
    ];

    // Reset all
    steps.forEach(s => {
        document.getElementById(`step-${s.id}`).className = 'pipeline-step';
        document.getElementById(`prog-${s.id}`).style.width = '0%';
        document.getElementById(`status-${s.id}`).textContent = '⏳';
    });

    for (const step of steps) {
        const el = document.getElementById(`step-${step.id}`);
        const prog = document.getElementById(`prog-${step.id}`);
        const status = document.getElementById(`status-${step.id}`);

        el.classList.add('active');
        showToast('info', '🔄', `Processing: ${step.label}...`);

        // Animate progress bar
        let pct = 0;
        const interval = setInterval(() => {
            pct = Math.min(pct + Math.random() * 12, 95);
            prog.style.width = pct + '%';
        }, step.delay / 15);

        await new Promise(r => setTimeout(r, step.delay));
        clearInterval(interval);
        prog.style.width = '100%';
        el.classList.remove('active');
        el.classList.add('done');
        status.textContent = '✅';

        showToast('success', '✅', step.label);
    }

    // Add simulated photos to gallery
    files.forEach((file, i) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const newPhoto = {
                id: 'new_' + Date.now() + '_' + i,
                src: e.target.result,
                thumb: e.target.result,
                title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
                description: 'AI analysis complete. This image has been processed by GPT-4o Vision and tagged with semantic labels. CLIP embeddings have been stored in pgvector for similarity search.',
                tags: ['uploaded', 'ai-analyzed', 'new'],
                googleLabels: ['Image', 'Photo', 'Picture'],
                category: 'nature',
                date: new Date().toISOString().split('T')[0],
                size: (file.size / 1024 / 1024).toFixed(1) + ' MB',
                dimensions: 'Processing...',
                similarity: 0.85,
                clipEmbedding: [Math.random(), Math.random(), Math.random(), Math.random()],
                model: 'GPT-4o Vision'
            };
            STATE.photos.unshift(newPhoto);
        };
        reader.readAsDataURL(file);
    });

    await new Promise(r => setTimeout(r, 600));
    showToast('success', '🎉', `${files.length} photo(s) fully processed by AI pipeline!`);
    updateStats();
}

// ==========================================
// SEMANTIC SEARCH
// ==========================================
function setSearch(query) {
    document.getElementById('semanticSearch').value = query;
    performSemanticSearch();
}

async function performSemanticSearch() {
    const query = document.getElementById('semanticSearch').value.trim();
    const grid = document.getElementById('searchResultsGrid');

    if (!query) {
        grid.innerHTML = `
      <div class="search-empty-state">
        <div class="empty-icon">🔍</div>
        <h3>Describe what you're looking for</h3>
        <p>Our AI will find matching photos using semantic understanding</p>
      </div>`;
        return;
    }

    grid.innerHTML = `
    <div class="search-empty-state" style="grid-column:1/-1">
      <div class="empty-icon" style="animation: pulse 1s infinite">🧠</div>
      <h3>AI Searching...</h3>
      <p>CLIP embeddings + Elasticsearch finding matching photos</p>
    </div>`;

    showToast('info', '🔍', `Searching for: "${query}"`);

    // Simulate semantic search delay
    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));

    // Keyword-based simulation of semantic matching
    const queryLower = query.toLowerCase();
    const keywords = queryLower.split(/\s+/);

    const scored = STATE.photos.map(photo => {
        let score = 0;
        const searchable = [
            photo.title, photo.description, ...photo.tags, ...photo.googleLabels, photo.category
        ].join(' ').toLowerCase();

        keywords.forEach(kw => {
            if (searchable.includes(kw)) score += 0.3;
        });

        // Boost by category keywords
        if (queryLower.includes('mountain') && photo.category === 'nature') score += 0.4;
        if ((queryLower.includes('city') || queryLower.includes('urban') || queryLower.includes('night')) && photo.category === 'city') score += 0.4;
        if ((queryLower.includes('food') || queryLower.includes('eat')) && photo.category === 'food') score += 0.4;
        if ((queryLower.includes('dog') || queryLower.includes('cat') || queryLower.includes('animal')) && photo.category === 'animals') score += 0.4;
        if ((queryLower.includes('portrait') || queryLower.includes('person') || queryLower.includes('people')) && photo.category === 'people') score += 0.4;

        // Add random CLIP-like variance
        score += Math.random() * 0.2;
        return { photo, score: Math.min(score, 1.0) };
    }).filter(r => r.score > 0.1).sort((a, b) => b.score - a.score);

    if (scored.length === 0) {
        grid.innerHTML = `
      <div class="search-empty-state" style="grid-column:1/-1">
        <div class="empty-icon">😔</div>
        <h3>No matching photos found</h3>
        <p>Try different keywords or upload photos that match your query</p>
      </div>`;
        showToast('info', '😔', 'No results found for this query');
        return;
    }

    showToast('success', '✅', `Found ${scored.length} matching photos`);

    // Bug fix: use data-photoid so the id is captured at render time (not closure)
    grid.innerHTML = scored.map(({ photo, score }, idx) => `
    <div class="photo-card" data-photoid="${photo.id}" onclick="openPhotoModalById(this.dataset.photoid)" style="animation-delay:${idx * 0.05}s">
      <img class="photo-card-img" src="${photo.thumb}" alt="${photo.title}" loading="lazy" />
      <div class="photo-card-overlay">
        <div class="photo-card-title">${photo.title}</div>
        <div class="photo-card-tags">
          ${photo.tags.slice(0, 3).map(t => `<span class="photo-tag">${t}</span>`).join('')}
        </div>
      </div>
      <div class="similarity-badge">CLIP ${(score * 100).toFixed(0)}%</div>
    </div>
  `).join('');
}

// Global search in header
document.getElementById('searchInput').addEventListener('input', debounce(function (e) {
    const query = e.target.value.trim().toLowerCase();
    if (!query) {
        STATE.filteredPhotos = [];
        if (document.getElementById('view-gallery').classList.contains('active')) renderPhotoGrid();
        return;
    }
    STATE.filteredPhotos = STATE.photos.filter(p => {
        const haystack = [p.title, p.description, ...p.tags, p.category].join(' ').toLowerCase();
        return haystack.includes(query);
    });
    if (document.getElementById('view-gallery').classList.contains('active')) renderPhotoGrid();
}, 300));

// Enter key for search views
document.getElementById('semanticSearch').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSemanticSearch();
});

// ==========================================
// ALBUMS
// ==========================================
function renderAlbums() {
    const grid = document.getElementById('albumsGrid');
    grid.innerHTML = ALBUMS_DATA.map(album => {
        const coverPhotos = album.photos.slice(0, 3).map(id => STATE.photos.find(p => p.id === id)).filter(Boolean);
        const mainPhoto = coverPhotos[0];
        const secondPhoto = coverPhotos[1];
        const thirdPhoto = coverPhotos[2];

        const fallbacks = [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=60',
            'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=300&q=60',
            'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=300&q=60'
        ];
        return `
      <div class="album-card" onclick="openAlbum('${album.id}')">
        <div class="album-cover">
          <img class="album-cover-img" src="${mainPhoto ? mainPhoto.thumb : fallbacks[0]}" alt="${album.name}" loading="lazy" />
          <img class="album-cover-img" src="${secondPhoto ? secondPhoto.thumb : fallbacks[1]}" alt="" loading="lazy" />
          <img class="album-cover-img" src="${thirdPhoto ? thirdPhoto.thumb : fallbacks[2]}" alt="" loading="lazy" />
        </div>
        <div class="album-info">
          <h3>${album.name}</h3>
          <p class="album-meta">${album.count} photos</p>
          <span class="album-tag">${album.tag}</span>
        </div>
      </div>
    `;
    }).join('');
}

function openAlbum(albumId) {
    const album = ALBUMS_DATA.find(a => a.id === albumId);
    if (!album) return;
    showToast('info', '📁', `Opening "${album.name}" — ${album.count} photos`);
    STATE.currentFilter = 'all';
    switchView('gallery', document.querySelector('[data-view="gallery"]'));
}

function createAlbum() {
    const name = prompt('Enter album name:');
    if (name && name.trim()) {
        const newAlbum = {
            id: 'a' + Date.now(),
            name: name.trim(),
            count: 0,
            tag: 'AI: Custom',
            photos: []
        };
        ALBUMS_DATA.push(newAlbum);
        renderAlbums();
        showToast('success', '📁', `Album "${name}" created!`);
    }
}

// ==========================================
// ANALYTICS
// ==========================================
function renderAnalytics() {
    updateStats();

    // Category breakdown
    const categories = {};
    STATE.photos.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
    });
    const maxCount = Math.max(...Object.values(categories), 1);
    const catEmoji = { nature: '🌿', people: '👤', city: '🏙️', animals: '🐾', food: '🍜' };

    document.getElementById('categoryBars').innerHTML = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .map(([cat, count]) => `
      <div class="cat-bar-row">
        <div class="cat-bar-label">
          <span class="cat-bar-name">${catEmoji[cat] || '📷'} ${cat}</span>
          <span class="cat-bar-val">${count}</span>
        </div>
        <div class="cat-bar-track">
          <div class="cat-bar-fill" style="width:${(count / maxCount * 100)}%"></div>
        </div>
      </div>
    `).join('');

    // Tag cloud
    const tagCounts = {};
    STATE.photos.forEach(p => {
        p.tags.forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; });
    });
    const tagColors = [
        ['rgba(168,85,247,0.15)', '#c084fc'],
        ['rgba(6,182,212,0.15)', '#22d3ee'],
        ['rgba(236,72,153,0.15)', '#f472b6'],
        ['rgba(16,185,129,0.15)', '#34d399'],
        ['rgba(245,158,11,0.15)', '#fbbf24'],
    ];
    const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 20);
    document.getElementById('tagCloud').innerHTML = sortedTags.map(([tag, count], i) => {
        const [bg, color] = tagColors[i % tagColors.length];
        const fontSize = Math.max(0.7, Math.min(1.1, 0.7 + (count / sortedTags[0][1]) * 0.4));
        return `<span class="tag-cloud-item" style="background:${bg};color:${color};border:1px solid ${color}40;font-size:${fontSize}rem">${tag} (${count})</span>`;
    }).join('');
}

function updateStats() {
    const total = STATE.photos.length;
    const tags = STATE.photos.reduce((acc, p) => acc + p.tags.length, 0);
    animateCounter(document.getElementById('statTotal'), total);
    animateCounter(document.getElementById('statAnalyzed'), total);
    animateCounter(document.getElementById('statTags'), tags);
    animateCounter(document.getElementById('statAlbums'), ALBUMS_DATA.length);
    document.getElementById('photoCount').textContent = total;
}

function animateCounter(el, target) {
    if (!el) return;
    const start = parseInt(el.textContent) || 0;
    const dur = 600;
    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min((now - startTime) / dur, 1);
        const val = Math.round(start + (target - start) * easeOut(progress));
        el.textContent = val.toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function easeOut(t) { return 1 - (1 - t) ** 3; }

// ==========================================
// SIMILAR PHOTOS VIEW
// ==========================================
function renderSimilarView() {
    const sourceGrid = document.getElementById('similarSourceGrid');
    sourceGrid.innerHTML = STATE.photos.slice(0, 9).map((p, i) => `
    <div class="similar-source-item" onclick="findSimilar('${p.id}', this)">
      <img src="${p.thumb}" alt="${p.title}" loading="lazy" />
    </div>
  `).join('');
}

function findSimilar(photoId, el) {
    document.querySelectorAll('.similar-source-item').forEach(i => i.classList.remove('selected'));
    el.classList.add('selected');

    const source = STATE.photos.find(p => p.id === photoId);
    const resultsEl = document.getElementById('similarResults');

    resultsEl.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;padding:16px;border-bottom:1px solid var(--border)">
      <span class="ai-pulse"></span>
      <strong>Finding similar photos using CLIP embeddings + pgvector...</strong>
    </div>`;

    showToast('info', '🔗', 'Computing vector similarity...');

    setTimeout(() => {
        const similar = STATE.photos
            .filter(p => p.id !== photoId)
            .map(p => ({
                photo: p,
                // Cosine similarity sim based on category + random
                score: (p.category === source.category ? 0.5 : 0.1) + Math.random() * 0.45
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);

        showToast('success', '✅', `Found ${similar.length} similar photos`);

        // Bug fix: use data-photoid instead of STATE.photos.indexOf(photo)
        // to avoid stale index references when photos array changes
        resultsEl.innerHTML = `
      <div style="padding:16px 16px 12px;border-bottom:1px solid var(--border);font-size:0.85rem;color:var(--text-secondary)">
        Similar to: <strong style="color:var(--text-primary)">${source.title}</strong>
      </div>
      <div class="photo-grid" style="padding:16px">
        ${similar.map(({ photo, score }) => `
          <div class="photo-card" data-photoid="${photo.id}" onclick="openPhotoModalById(this.dataset.photoid)">
            <img class="photo-card-img" src="${photo.thumb}" alt="${photo.title}" loading="lazy" />
            <div class="photo-card-overlay">
              <div class="photo-card-title">${photo.title}</div>
            </div>
            <div class="similarity-badge">${(score * 100).toFixed(0)}% match</div>
          </div>
        `).join('')}
      </div>`;
    }, 1400 + Math.random() * 600);
}

// ==========================================
// SETTINGS
// ==========================================
function openSettings() {
    document.getElementById('settingsModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSettingsModal(e) {
    if (e.target === document.getElementById('settingsModal')) {
        document.getElementById('settingsModal').classList.remove('active');
        document.body.style.overflow = '';
    }
}

function saveSettings() {
    STATE.settings.openaiKey = document.getElementById('openaiKey').value;
    STATE.settings.googleKey = document.getElementById('googleKey').value;
    STATE.settings.defaultModel = document.getElementById('defaultModel').value;
    STATE.settings.storageProvider = document.getElementById('storageProvider').value;
    STATE.settings.backendUrl = document.getElementById('backendUrl').value;
    STATE.settings.similarityThreshold = parseFloat(document.getElementById('similarityThreshold').value);

    // Save to localStorage
    localStorage.setItem('photovault_settings', JSON.stringify(STATE.settings));
    document.getElementById('settingsModal').classList.remove('active');
    document.body.style.overflow = '';
    showToast('success', '✅', 'Settings saved successfully');
}

// Load settings from localStorage
function loadSettings() {
    const saved = localStorage.getItem('photovault_settings');
    if (saved) {
        Object.assign(STATE.settings, JSON.parse(saved));
        if (STATE.settings.backendUrl) {
            document.getElementById('backendUrl').value = STATE.settings.backendUrl;
        }
        if (STATE.settings.similarityThreshold) {
            const slider = document.getElementById('similarityThreshold');
            slider.value = STATE.settings.similarityThreshold;
            document.getElementById('thresholdVal').textContent = STATE.settings.similarityThreshold.toFixed(2);
        }
    }
}

// Range slider live update
document.getElementById('similarityThreshold').addEventListener('input', function () {
    document.getElementById('thresholdVal').textContent = parseFloat(this.value).toFixed(2);
});

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(type, icon, message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;
    container.appendChild(toast);

    // Auto remove after 3.5s
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }
    }, 3500);

    // Keep max 5 toasts
    const toasts = container.querySelectorAll('.toast');
    if (toasts.length > 5) toasts[0].remove();
}

// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        document.getElementById('settingsModal').classList.remove('active');
        document.body.style.overflow = '';
    }
    if (e.key === 'ArrowLeft' && document.getElementById('photoModal').classList.contains('active')) {
        navigateModal(-1);
    }
    if (e.key === 'ArrowRight' && document.getElementById('photoModal').classList.contains('active')) {
        navigateModal(1);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});

// ==========================================
// UTILITY
// ==========================================
function debounce(fn, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), delay);
    };
}

// ==========================================
// INITIALIZATION
// ==========================================
function init() {
    // Load photos into state
    STATE.photos = [...SAMPLE_PHOTOS];

    // Init canvas animation
    initNeuralCanvas();

    // Render initial gallery
    renderPhotoGrid();

    // Update stat counters
    updateStats();

    // Load saved settings
    loadSettings();

    // Welcome toast
    setTimeout(() => {
        showToast('success', '🚀', 'Drisyamitra AI loaded — 12 photos analyzed');
    }, 800);

    // AI status toast
    setTimeout(() => {
        showToast('info', '🧠', 'GPT-4o Vision & CLIP models online ✅');
    }, 2000);

    // Pre-load tabs
    setTimeout(() => renderAlbums(), 200);
    setTimeout(() => renderAnalytics(), 400);
    setTimeout(() => renderSimilarView(), 600);

    console.log('%c📸 PhotoVault AI', 'font-size:20px;font-weight:bold;background:linear-gradient(135deg,#a855f7,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent');
    console.log('%cFrontend — HTML5 + CSS3 + Vanilla JS (ES6+)', 'color:#8892a4');
    console.log('%cBackend — Python FastAPI + Uvicorn', 'color:#8892a4');
    console.log('%cAI — GPT-4o Vision + Google Vision + CLIP + BLIP-2', 'color:#8892a4');
    console.log('%cStorage — Amazon S3 + PostgreSQL + pgvector', 'color:#8892a4');
    console.log('%cSearch — Elasticsearch + Redis', 'color:#8892a4');
    console.log('%cQueue — Celery + Redis Workers', 'color:#8892a4');
}

// Guard: ensure init() runs exactly once no matter how script is loaded
let _initialized = false;
function safeInit() {
    if (_initialized) return;
    _initialized = true;
    init();
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeInit);
} else {
    safeInit();
}
