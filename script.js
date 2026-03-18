// script.js - Lógica principal usando JS Vanilla

// --- Mock Data ---
const destinations = [
    {
        id: 1,
        name: "Chapada Diamantina",
        state: "BA",
        safetyScore: 94,
        image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=800&h=600",
        coordinates: [-12.56, -41.39],
        tags: ["Trilhas", "Retiro"]
    },
    {
        id: 2,
        name: "Florianópolis",
        state: "SC",
        safetyScore: 91,
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        coordinates: [-27.59, -48.54],
        tags: ["Praias", "Gastronomia"]
    },
    {
        id: 3,
        name: "Ouro Preto",
        state: "MG",
        safetyScore: 88,
        image: "https://images.unsplash.com/photo-1502003148287-a82ef80a6abc?auto=format&fit=crop&w=800&q=80",
        coordinates: [-20.38, -43.50],
        tags: ["História", "Cultura"]
    }
];

const lodgings = [
    { id: 1, name: "Selina Montevideo", type: "Coliving/Hostel", location: "Montevidéu, Uruguai", price: "$$", rating: 4.8, image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=600&h=400", url: "https://www.booking.com/city/uy/montevideo.pt-br.html" },
    { id: 2, name: "Patagonia Eco Domes", type: "Eco Lodge", location: "El Chaltén, Argentina", price: "$$$", rating: 4.9, image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=600&h=400", url: "https://www.booking.com/region/ar/patagonia-argentina.pt-br.html" },
    { id: 3, name: "Hotel Casa Real", type: "Pousada Premium", location: "Santiago, Chile", price: "$$$", rating: 4.9, image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=600&h=400", url: "https://www.booking.com/city/cl/santiago.pt-br.html" },
    { id: 4, name: "Pousada dos Anjos", type: "Pousada Central", location: "Sul de Minas, Brasil", price: "$$", rating: 4.8, image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600&h=400", url: "https://www.booking.com/region/br/minas-gerais.pt-br.html" }
];

// Função para renderizar os cards de destino
function renderDestinations() {
    const listContainer = document.getElementById('destinations-list');
    if (!listContainer) return;
    
    listContainer.innerHTML = destinations.map(dest => `
        <div class="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow border border-gray-100 group cursor-pointer" onclick="focusOnMap(${dest.coordinates[0]}, ${dest.coordinates[1]})">
            <div class="h-40 overflow-hidden relative">
                <img src="${dest.image}" alt="${dest.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1">
                    <i class="ph-fill ph-shield-check text-green-500"></i> ${dest.safetyScore}% Seguro
                </div>
            </div>
            <div class="p-4">
                <h4 class="font-bold text-gray-900 text-lg mb-1">${dest.name}, ${dest.state}</h4>
                <div class="flex gap-2">
                    ${dest.tags.map(tag => `<span class="bg-primary-50 text-primary-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">${tag}</span>`).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

// Variável global para o mapa Leaflet
let map;

// Inicializa o Mapa Leaflet
function initMap() {
    const mapContainer = document.getElementById('map-container');
    if (!mapContainer) return;

    // Centraliza o mapa inicialmente na América Latina
    map = L.map('map-container').setView([-15.0, -60.0], 3);

    // Tiles do CartoDB Positron
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Dados baseados em índices criminais e estatísticas internacionais (Mock - América Latina)
    // severity: índice de violência (0 = muito seguro a 1 = crítico/inseguro)
    const policeData = [
        // Brasil
        { zone: "Sudeste (BR)", lat: -21.00, lng: -46.00, severity: 0.8, spread: 3.5 },
        { zone: "Nordeste (BR)", lat: -10.00, lng: -40.00, severity: 0.9, spread: 4.5 },
        { zone: "Norte (BR)", lat: -3.00, lng: -60.00, severity: 0.65, spread: 5.5 },
        { zone: "Sul (BR)", lat: -27.00, lng: -52.00, severity: 0.4, spread: 2.5 },
        
        // Resto da América Latina
        { zone: "México Central", lat: 19.43, lng: -99.13, severity: 0.95, spread: 4.5 },
        { zone: "América Central (Triângulo Norte)", lat: 14.00, lng: -88.00, severity: 0.95, spread: 3.0 },
        { zone: "Colômbia", lat: 4.57, lng: -74.29, severity: 0.75, spread: 3.5 },
        { zone: "Peru", lat: -10.00, lng: -75.00, severity: 0.65, spread: 3.5 },
        { zone: "Chile (Sul/Central)", lat: -35.44, lng: -71.66, severity: 0.3, spread: 3.0 }, // Maior segurança relativa (Verde)
        { zone: "Argentina (Centro/Norte)", lat: -32.60, lng: -60.38, severity: 0.5, spread: 4.0 },
        { zone: "Argentina (Patagônia)", lat: -45.00, lng: -68.00, severity: 0.2, spread: 3.0 }, // Verde
        { zone: "Uruguai", lat: -32.52, lng: -55.76, severity: 0.15, spread: 1.5 }, // Maior segurança (Verde brilhante)
        { zone: "Equador", lat: -1.83, lng: -78.18, severity: 0.85, spread: 2.0 },
        { zone: "Venezuela", lat: 6.42, lng: -66.58, severity: 0.95, spread: 4.0 },
        { zone: "Bolívia", lat: -16.29, lng: -63.58, severity: 0.6, spread: 3.5 }
    ];

    const heatData = [];
    
    // Espalhar milhares de pontos pelas zonas para criar as manchas climáticas do heatmap em escala continental
    policeData.forEach(region => {
        const pointsCount = Math.floor(region.severity * 400) + 150; 
        
        for(let i = 0; i < pointsCount; i++) {
            // Distribuição Gaussiana
            const r1 = Math.random();
            const r2 = Math.random();
            const radius = region.spread * Math.sqrt(-2.0 * Math.log(r1 === 0 ? 0.001 : r1));
            const theta = 2.0 * Math.PI * r2;
            
            const latOffset = radius * Math.cos(theta);
            const lngOffset = radius * Math.sin(theta);
            
            let localIntensity = region.severity + (Math.random() * 0.2 - 0.1);
            localIntensity = Math.max(0.1, Math.min(1.0, localIntensity));
            
            heatData.push([
                region.lat + latOffset, 
                region.lng + lngOffset, 
                localIntensity
            ]);
        }
    });

    // Configurando a camada de calor (Heatmap)
    L.heatLayer(heatData, {
        radius: 35,     // Raio ajustado para visão macro
        blur: 25,       // Desfoque ajustado para abranger o continente
        maxZoom: 10,
        max: 4.0,       // Ajuste fino para saturação continental
        gradient: {
            0.15: '#00ff00',  // Área Verde (Maior Segurança)
            0.35: '#aaff00',  // Verde claro
            0.55: 'yellow',   // Amarelo
            0.75: 'orange',   // Laranja
            1.00: 'red'       // Área Vermelha (Menor Segurança)
        }
    }).addTo(map);

    // Adicionando os marcadores dos destinos mockados por cima
    destinations.forEach(dest => {
        const customIcon = L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: #10b981; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-family: 'Inter', sans-serif; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); font-size: 12px;">${dest.safetyScore}</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });

        const marker = L.marker(dest.coordinates, {icon: customIcon}).addTo(map);
        marker.bindPopup(`<b>${dest.name}</b><br>Índice de segurança: ${dest.safetyScore}%`);
    });
}

function focusOnMap(lat, lng) {
    if (map) {
        map.flyTo([lat, lng], 8, { duration: 1.5 });
    }
}

function renderLodgings() {
    const list = document.getElementById('lodgings-list');
    if (!list) return;
    
    list.innerHTML = lodgings.map(l => `
        <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all group flex flex-col h-full cursor-pointer">
            <div class="h-48 overflow-hidden relative">
                <img src="${l.image}" alt="${l.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-2 py-1 rounded shadow-sm">
                    ${l.type}
                </div>
            </div>
            <div class="p-4 flex flex-col flex-1">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-bold text-gray-900 text-lg line-clamp-1">${l.name}</h4>
                    <span class="text-sm text-gray-500 font-medium">${l.price}</span>
                </div>
                <p class="text-xs text-gray-500 mt-0 mb-3 flex items-center gap-1"><i class="ph-fill ph-map-pin"></i> ${l.location}</p>
                <div class="flex items-center gap-1 text-sm text-gray-800 mb-4 bg-gray-50 px-2 py-1 w-max rounded text-[11px] font-medium border border-gray-200">
                    <div class="flex mr-1">
                        <i class="ph-fill ph-star text-yellow-400"></i> ${l.rating}
                    </div>
                    <span>•</span>
                    <i class="ph-fill ph-shield-check text-green-500 ml-1"></i> Check de Segurança
                </div>
                <div class="mt-auto">
                    <div class="w-full text-center py-2 bg-primary-50 text-primary-600 font-bold rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors border border-primary-100 flex items-center justify-center gap-2">
                        Reservar Especial <i class="ph-bold ph-arrow-up-right"></i>
                    </div>
                </div>
            </div>
        </a>
    `).join('');
}

function initChart() {
    const ctx = document.getElementById('safetyChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Viagens Seguras', 'Atenção Requerida', 'Incidentes Menores'],
            datasets: [{
                data: [85, 12, 3],
                backgroundColor: ['#10b981', '#fbbf24', '#ef4444'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { family: "'Inter', sans-serif" } }
                }
            },
            cutout: '75%'
        }
    });
}

// Inicializa a biblioteca AOS para animação no scroll
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        once: true, // as animações ocorrem apenas uma vez
        offset: 50, // offset (em px) antes da animação acontecer
    });

    // Detectar scroll para adicionar classe ao navbar
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('navbar-scrolled', 'py-1');
            navbar.classList.remove('py-3');
        } else {
            navbar.classList.remove('navbar-scrolled', 'py-1');
            navbar.classList.add('py-3');
        }
    });

    renderDestinations();
    initMap();
    renderLodgings();
    initChart();
});

// Funções para Controle do Modal do "Como Funciona"
function openModal() {
    const modal = document.getElementById('howItWorksModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden'; // Evita scrolar a pagina com modal aberto
    }
}

function closeModal() {
    const modal = document.getElementById('howItWorksModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = 'auto'; // Restaura scroll
    }
}
