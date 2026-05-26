import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Sparkles,
  Shield,
  Flame,
  Zap,
  TrendingUp,
  Plus,
  Trash2,
  X,
  Award,
  Info,
  Moon,
  Sun,
  Activity,
  GitCompare,
  Users,
  BookOpen,
  Scale,
  Ruler,
  RotateCcw,
  ShoppingBag,
  HelpCircle,
  ChevronRight,
  BookOpenCheck,
  Coins
} from 'lucide-react';
import './App.css';

// Konfigurasi Jenis Elemen Pokémon (Peta Warna Glowing)
const TYPE_CONFIGS = {
  normal: { color: '#A8A77A', glow: 'rgba(168, 167, 122, 0.4)', namaIndo: 'Normal' },
  fire: { color: '#EE8130', glow: 'rgba(238, 129, 48, 0.4)', namaIndo: 'Api' },
  water: { color: '#6390F0', glow: 'rgba(99, 144, 240, 0.4)', namaIndo: 'Air' },
  electric: { color: '#F7D02C', glow: 'rgba(247, 208, 44, 0.4)', namaIndo: 'Listrik' },
  grass: { color: '#7AC74C', glow: 'rgba(122, 199, 76, 0.4)', namaIndo: 'Rumput' },
  ice: { color: '#96D9D6', glow: 'rgba(150, 217, 214, 0.4)', namaIndo: 'Es' },
  fighting: { color: '#C22E28', glow: 'rgba(194, 46, 40, 0.4)', namaIndo: 'Petarung' },
  poison: { color: '#A33EA1', glow: 'rgba(163, 62, 161, 0.4)', namaIndo: 'Racun' },
  ground: { color: '#E2BF65', glow: 'rgba(226, 191, 101, 0.4)', namaIndo: 'Tanah' },
  flying: { color: '#A98FF3', glow: 'rgba(169, 143, 243, 0.4)', namaIndo: 'Terbang' },
  psychic: { color: '#F95587', glow: 'rgba(249, 85, 135, 0.4)', namaIndo: 'Psikis' },
  bug: { color: '#A6B91A', glow: 'rgba(166, 185, 26, 0.4)', namaIndo: 'Serangga' },
  rock: { color: '#B6A136', glow: 'rgba(182, 161, 54, 0.4)', namaIndo: 'Batu' },
  ghost: { color: '#735797', glow: 'rgba(115, 87, 151, 0.4)', namaIndo: 'Hantu' },
  dragon: { color: '#6F35FC', glow: 'rgba(111, 53, 252, 0.4)', namaIndo: 'Naga' },
  steel: { color: '#B7B7CE', glow: 'rgba(183, 183, 206, 0.4)', namaIndo: 'Baja' },
  fairy: { color: '#D685AD', glow: 'rgba(214, 133, 173, 0.4)', namaIndo: 'Peri' },
  dark: { color: '#705746', glow: 'rgba(112, 87, 70, 0.4)', namaIndo: 'Gelap' },
};

// Daftar Berry yang dapat dibeli
const BERRY_SHOP_ITEMS = [
  { id: 'oran', name: 'Oran Berry', price: 50, stat: 'hp', bonus: 15, desc: 'Meningkatkan HP sebesar +15 secara permanen.', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/berries/oran-berry.png' },
  { id: 'cheri', name: 'Cheri Berry', price: 75, stat: 'attack', bonus: 10, desc: 'Meningkatkan Attack sebesar +10 secara permanen.', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/berries/cheri-berry.png' },
  { id: 'rawst', name: 'Rawst Berry', price: 75, stat: 'defense', bonus: 10, desc: 'Meningkatkan Defense sebesar +10 secara permanen.', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/berries/rawst-berry.png' },
  { id: 'pecha', name: 'Pecha Berry', price: 100, stat: 'speed', bonus: 12, desc: 'Meningkatkan Speed sebesar +12 secara permanen.', img: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/berries/pecha-berry.png' },
];

function App() {
  // Navigasi Aktif
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State Tema Protokol
  const [theme, setTheme] = useState('dark');

  // State sinkronisasi data dari PokeAPI
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState(null);

  // State Pencarian dan Penyaringan Explorer
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('id-asc');

  // State Detail Slide-out
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [pokemonDescription, setPokemonDescription] = useState('');
  const [loadingDescription, setLoadingDescription] = useState(false);
  const [detailTab, setDetailTab] = useState('stats');

  const handleSelectPokemon = async (poke) => {
    if (!poke) {
      setSelectedPokemon(null);
      return;
    }
    setSelectedPokemon(poke);
    setDetailTab('stats');
    setPokemonDescription('');
    setLoadingDescription(true);
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${poke.id}`);
      if (res.ok) {
        const data = await res.json();
        const entry = data.flavor_text_entries.find(e => e.language.name === 'id') || 
                      data.flavor_text_entries.find(e => e.language.name === 'en');
        if (entry) {
          setPokemonDescription(entry.flavor_text.replace(/\f/g, '\n').replace(/\n/g, ' '));
        } else {
          setPokemonDescription('Tidak ada deskripsi taktis untuk spesies ini.');
        }
      } else {
        setPokemonDescription('Gagal mengunduh deskripsi taktis dari database server.');
      }
    } catch (err) {
      console.error(err);
      setPokemonDescription('Gagal menghubungi database server.');
    } finally {
      setLoadingDescription(false);
    }
  };

  // State Komparasi Pokémon
  const [compareLeft, setCompareLeft] = useState(null);
  const [compareRight, setCompareRight] = useState(null);

  // State Arena Simulasi Pertempuran
  const [battleActive, setBattleActive] = useState(false);
  const [battleLog, setBattleLog] = useState([]);
  const [hpLeft, setHpLeft] = useState(100);
  const [hpRight, setHpRight] = useState(100);
  const [hpMaxLeft, setHpMaxLeft] = useState(100);
  const [hpMaxRight, setHpMaxRight] = useState(100);
  const [battleLeftClass, setBattleLeftClass] = useState('');
  const [battleRightClass, setBattleRightClass] = useState('');
  const battleIntervalRef = useRef(null);

  // State Koin Pelatih & Inventaris Berry
  const [coins, setCoins] = useState(() => {
    const savedCoins = localStorage.getItem('pokedash_coins');
    return savedCoins ? parseInt(savedCoins) : 1000;
  });

  // State Skuad Impian (Disimpan di localStorage)
  const [team, setTeam] = useState(() => {
    const savedTeam = localStorage.getItem('pokedash_team');
    return savedTeam ? JSON.parse(savedTeam) : Array(6).fill(null);
  });
  
  const [teamSlotToSelect, setTeamSlotToSelect] = useState(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [modalSearchQuery, setModalSearchQuery] = useState('');

  // FITUR BARU: State Panduan Pengguna Interaktif (Onboarding Dashboard)
  const [tutorialStep, setTutorialStep] = useState(0);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  // 1. Sinkronisasi Data Awal dan Caching
  useEffect(() => {
    const loadPokemonData = async () => {
      try {
        setLoading(true);
        const cachedData = localStorage.getItem('pokedash_cache_v2');
        
        if (cachedData) {
          setPokemonList(JSON.parse(cachedData));
          setLoading(false);
          return;
        }

        // Fetch daftar index utama dari Kanto (151 Pokemon pertama)
        const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
        if (!res.ok) throw new Error("Kesalahan respons server saat mengunduh daftar pokemon");
        const listData = await res.json();
        
        const details = [];
        const total = listData.results.length;

        // Fetch detail secara berurutan dalam kelompok 15 demi menjaga kapasitas dan kecepatan
        const chunkSize = 15;
        for (let i = 0; i < total; i += chunkSize) {
          const chunk = listData.results.slice(i, i + chunkSize);
          const chunkPromises = chunk.map(async (p) => {
            const detailRes = await fetch(p.url);
            if (!detailRes.ok) return null;
            const d = await detailRes.json();
            return {
              id: d.id,
              name: d.name,
              image: d.sprites.other['official-artwork'].front_default || d.sprites.front_default,
              types: d.types.map(t => t.type.name),
              stats: d.stats.map(s => ({ name: s.stat.name, value: s.base_stat })),
              height: d.height / 10, // Desimeter ke Meter
              weight: d.weight / 10, // Hektogram ke Kilogram
              abilities: d.abilities.map(a => a.ability.name),
              moves: d.moves.slice(0, 12).map(m => m.move.name),
            };
          });

          const chunkResults = await Promise.all(chunkPromises);
          details.push(...chunkResults.filter(Boolean));
          setLoadingProgress(Math.min(100, Math.round(((i + chunkSize) / total) * 100)));
        }

        details.sort((a, b) => a.id - b.id);
        
        localStorage.setItem('pokedash_cache_v2', JSON.stringify(details));
        setPokemonList(details);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Sinkronisasi database intelijen Pokémon gagal. Silakan periksa koneksi internet Anda.");
        setLoading(false);
      }
    };

    loadPokemonData();
  }, []);

  // Menyimpan dan Mensinkronkan Koin & Tema
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('pokedash_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('pokedash_team', JSON.stringify(team));
  }, [team]);

  // Setelan default pokemon pembanding ketika data telah siap
  useEffect(() => {
    if (pokemonList.length >= 2 && !compareLeft && !compareRight) {
      setCompareLeft(pokemonList[0]); // Bulbasaur
      setCompareRight(pokemonList[3]); // Charmander
    }
  }, [pokemonList, compareLeft, compareRight]);

  // Hentikan simulasi pertarungan jika berpindah halaman tab
  useEffect(() => {
    if (battleIntervalRef.current) {
      clearInterval(battleIntervalRef.current);
      setBattleActive(false);
    }
  }, [activeTab]);

  // 2. Kalkulasi Analitik Real-time
  const dashboardStats = useMemo(() => {
    if (pokemonList.length === 0) return null;

    const typeTally = {};
    let heavyweight = pokemonList[0];
    let speeddemon = pokemonList[0];
    let highestBST = pokemonList[0];

    pokemonList.forEach(poke => {
      poke.types.forEach(t => {
        typeTally[t] = (typeTally[t] || 0) + 1;
      });

      if (poke.weight > heavyweight.weight) heavyweight = poke;

      const pokeSpeed = poke.stats.find(s => s.name === 'speed')?.value || 0;
      const currentSpeed = speeddemon.stats.find(s => s.name === 'speed')?.value || 0;
      if (pokeSpeed > currentSpeed) speeddemon = poke;

      const pokeBST = poke.stats.reduce((acc, curr) => acc + curr.value, 0);
      const currentBST = highestBST.stats.reduce((acc, curr) => acc + curr.value, 0);
      if (pokeBST > currentBST) highestBST = poke;
    });

    const sortedTypes = Object.entries(typeTally)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    return {
      total: pokemonList.length,
      heavyweight,
      speeddemon,
      highestBST,
      topTypes: sortedTypes.slice(0, 6)
    };
  }, [pokemonList]);

  // Papan Peringkat Top 5 Pokémon Terkuat berdasarkan BST
  const bstLeaderboard = useMemo(() => {
    return [...pokemonList]
      .map(poke => {
        const bst = poke.stats.reduce((acc, curr) => acc + curr.value, 0);
        return { ...poke, bst };
      })
      .sort((a, b) => b.bst - a.bst)
      .slice(0, 5);
  }, [pokemonList]);

  // 3. Filter & Sort Pokédex Explorer
  const filteredPokemonList = useMemo(() => {
    return pokemonList
      .filter(poke => {
        const matchesSearch = poke.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              poke.id.toString().includes(searchQuery);
        const matchesType = selectedType === 'all' || poke.types.includes(selectedType);
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'id-asc') return a.id - b.id;
        if (sortBy === 'id-desc') return b.id - a.id;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
        
        if (sortBy === 'speed-desc') {
          const speedA = a.stats.find(s => s.name === 'speed')?.value || 0;
          const speedB = b.stats.find(s => s.name === 'speed')?.value || 0;
          return speedB - speedA;
        }
        if (sortBy === 'attack-desc') {
          const atkA = a.stats.find(s => s.name === 'attack')?.value || 0;
          const atkB = b.stats.find(s => s.name === 'attack')?.value || 0;
          return atkB - atkA;
        }
        if (sortBy === 'bst-desc') {
          const bstA = a.stats.reduce((acc, curr) => acc + curr.value, 0);
          const bstB = b.stats.reduce((acc, curr) => acc + curr.value, 0);
          return bstB - bstA;
        }
        return 0;
      });
  }, [pokemonList, searchQuery, selectedType, sortBy]);

  // Pencarian untuk modal skuad
  const filteredModalList = useMemo(() => {
    return pokemonList.filter(poke => 
      poke.name.toLowerCase().includes(modalSearchQuery.toLowerCase()) ||
      poke.id.toString().includes(modalSearchQuery)
    );
  }, [pokemonList, modalSearchQuery]);

  // 4. Kalkulasi Agregat Skuad Impian
  const teamAggregates = useMemo(() => {
    const activeTeam = team.filter(Boolean);
    if (activeTeam.length === 0) return null;

    const count = activeTeam.length;
    let totalHP = 0;
    let totalAtk = 0;
    let totalDef = 0;
    let totalSpd = 0;
    let totalWeight = 0;
    let totalHeight = 0;
    const typesPresent = new Set();

    activeTeam.forEach(poke => {
      totalHP += poke.stats.find(s => s.name === 'hp')?.value || 0;
      totalAtk += poke.stats.find(s => s.name === 'attack')?.value || 0;
      totalDef += poke.stats.find(s => s.name === 'defense')?.value || 0;
      totalSpd += poke.stats.find(s => s.name === 'speed')?.value || 0;
      totalWeight += poke.weight;
      totalHeight += poke.height;
      poke.types.forEach(t => typesPresent.add(t));
    });

    return {
      avgHP: Math.round(totalHP / count),
      avgAtk: Math.round(totalAtk / count),
      avgDef: Math.round(totalDef / count),
      avgSpd: Math.round(totalSpd / count),
      totalWeight: totalWeight.toFixed(1),
      avgHeight: (totalHeight / count).toFixed(2),
      uniqueTypesCount: typesPresent.size,
      types: Array.from(typesPresent)
    };
  }, [team]);

  // 5. Logika Simulasi Pertarungan Turn-Based
  const startBattleSimulation = () => {
    if (!compareLeft || !compareRight) return;
    if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);

    const leftName = compareLeft.name.toUpperCase();
    const rightName = compareRight.name.toUpperCase();
    
    const maxHPLeft = (compareLeft.stats.find(s => s.name === 'hp')?.value || 100) * 2;
    const maxHPRight = (compareRight.stats.find(s => s.name === 'hp')?.value || 100) * 2;
    
    setHpLeft(maxHPLeft);
    setHpMaxLeft(maxHPLeft);
    setHpRight(maxHPRight);
    setHpMaxRight(maxHPRight);
    
    setBattleActive(true);
    setBattleLog([`⚔️ MEMULAI PERTANDINGAN SIMULASI ARENA: ${leftName} vs ${rightName}!`]);

    let currentHPLeft = maxHPLeft;
    let currentHPRight = maxHPRight;
    let currentTurn = compareLeft.stats.find(s => s.name === 'speed')?.value >= compareRight.stats.find(s => s.name === 'speed')?.value ? 'left' : 'right';

    battleIntervalRef.current = setInterval(() => {
      const isCritical = Math.random() < 0.15;
      
      if (currentTurn === 'left') {
        setBattleLeftClass('attacking-left');
        setTimeout(() => setBattleLeftClass(''), 250);
        setBattleRightClass('damaged');
        setTimeout(() => setBattleRightClass(''), 400);

        const atk = compareLeft.stats.find(s => s.name === 'attack')?.value || 50;
        const def = compareRight.stats.find(s => s.name === 'defense')?.value || 50;
        
        let dmg = Math.max(8, Math.round((atk / (def * 0.7)) * 12 + (Math.random() * 8)));
        if (isCritical) dmg = Math.round(dmg * 1.5);

        currentHPRight = Math.max(0, currentHPRight - dmg);
        setHpRight(currentHPRight);

        const moves = compareLeft.moves.length > 0 ? compareLeft.moves : ['Tackle'];
        const moveUsed = moves[Math.floor(Math.random() * Math.min(moves.length, 5))].toUpperCase();

        setBattleLog(prev => [
          ...prev, 
          `💥 ${leftName} menggunakan ${moveUsed}! ${isCritical ? '🔥 SERANGAN KRITIS! ' : ''}Menghasilkan ${dmg} DMG ke ${rightName}.`
        ]);

        if (currentHPRight <= 0) {
          clearInterval(battleIntervalRef.current);
          setBattleActive(false);
          setCoins(prev => prev + 150);
          setBattleLog(prev => [
            ...prev,
            `🏆 PERTANDINGAN SELESAI! ${leftName} menumbangkan ${rightName}!`,
            `🪙 Pelatih mendapatkan hadiah +150 PokéCoins!`
          ]);
          return;
        }
        currentTurn = 'right';
      } else {
        setBattleRightClass('attacking-right');
        setTimeout(() => setBattleRightClass(''), 250);
        setBattleLeftClass('damaged');
        setTimeout(() => setBattleLeftClass(''), 400);

        const atk = compareRight.stats.find(s => s.name === 'attack')?.value || 50;
        const def = compareLeft.stats.find(s => s.name === 'defense')?.value || 50;
        
        let dmg = Math.max(8, Math.round((atk / (def * 0.7)) * 12 + (Math.random() * 8)));
        if (isCritical) dmg = Math.round(dmg * 1.5);

        currentHPLeft = Math.max(0, currentHPLeft - dmg);
        setHpLeft(currentHPLeft);

        const moves = compareRight.moves.length > 0 ? compareRight.moves : ['Tackle'];
        const moveUsed = moves[Math.floor(Math.random() * Math.min(moves.length, 5))].toUpperCase();

        setBattleLog(prev => [
          ...prev, 
          `⚡ ${rightName} membalas dengan ${moveUsed}! ${isCritical ? '🔥 SERANGAN KRITIS! ' : ''}Menghasilkan ${dmg} DMG ke ${leftName}.`
        ]);

        if (currentHPLeft <= 0) {
          clearInterval(battleIntervalRef.current);
          setBattleActive(false);
          setCoins(prev => prev + 150);
          setBattleLog(prev => [
            ...prev,
            `🏆 PERTANDINGAN SELESAI! ${rightName} menumbangkan ${leftName}!`,
            `🪙 Pelatih mendapatkan hadiah +150 PokéCoins!`
          ]);
          return;
        }
        currentTurn = 'left';
      }
    }, 1200);
  };

  // 6. Logika Toko Berry & Pemberian Makan Skuad
  const buyAndFeedBerry = (berry, pokemonIndex) => {
    if (coins < berry.price) {
      alert("❌ PokéCoins Anda tidak mencukupi untuk melakukan transaksi!");
      return;
    }

    const targetPoke = team[pokemonIndex];
    if (!targetPoke) {
      alert("❌ Silakan pilih slot skuad yang memiliki Pokémon!");
      return;
    }

    const updatedTeam = [...team];
    const newPoke = { ...targetPoke };
    
    newPoke.stats = newPoke.stats.map(s => {
      const statMap = {
        hp: 'hp',
        attack: 'attack',
        defense: 'defense',
        speed: 'speed'
      };
      if (s.name === statMap[berry.stat]) {
        return { ...s, value: s.value + berry.bonus };
      }
      return s;
    });

    updatedTeam[pokemonIndex] = newPoke;
    setTeam(updatedTeam);
    setCoins(prev => prev - berry.price);
    
    alert(`🍇 Sukses! Anda memberi makan ${berry.name} kepada ${newPoke.name.toUpperCase()}!\nStat ${berry.stat.toUpperCase()} meningkat +${berry.bonus}!`);
  };

  // 7. Pengendali Aksi Skuad Impian
  const handleOpenTeamModal = (slotIndex) => {
    setTeamSlotToSelect(slotIndex);
    setSearchModalOpen(true);
  };

  const handleAddPokeToTeam = (poke) => {
    const updatedTeam = [...team];
    updatedTeam[teamSlotToSelect] = poke;
    setTeam(updatedTeam);
    setSearchModalOpen(false);
    setModalSearchQuery('');
  };

  const handleRemoveFromTeam = (slotIndex, e) => {
    e.stopPropagation();
    const updatedTeam = [...team];
    updatedTeam[slotIndex] = null;
    setTeam(updatedTeam);
  };

  const handleClearTeam = () => {
    if (window.confirm("Apakah Anda yakin ingin mengosongkan seluruh anggota Skuad Impian?")) {
      setTeam(Array(6).fill(null));
    }
  };

  // Data Langkah-langkah Onboarding Panduan Dashboard
  const TUTORIAL_STEPS = [
    {
      title: "🔍 Eksplorasi Pokédex Nasional",
      icon: <BookOpenCheck size={28} style={{ color: 'var(--accent-cyan)' }} />,
      desc: "Langkah pertama Anda adalah menavigasi ke tab Pokédex Kanto. Cari Pokémon favorit Anda berdasarkan nama atau nomor ID, dan saring sesuai tipe elemen. Klik kartu Pokémon tersebut untuk melihat detail biologis dan logistik statistiknya."
    },
    {
      title: "⚔️ Arena Simulasi & Komparasi",
      icon: <GitCompare size={28} style={{ color: 'var(--accent-pink)' }} />,
      desc: "Pilih tab Arena & Komparasi. Anda dapat menyejajarkan dua Pokémon berbeda untuk membandingkan statistik dasar mereka. Tekan tombol 'Mulai Simulasi Tempur' untuk mensimulasikan pertempuran turn-based interaktif. Pemenang akan dihadiahi koin!"
    },
    {
      title: "👥 Rakit Skuad Impian Tempur",
      icon: <Users size={28} style={{ color: 'var(--accent-purple)' }} />,
      desc: "Menuju ke tab Skuad Impian dan klik pada salah satu dari 6 slot kosong yang tersedia untuk menugaskan Pokémon. Sistem akan secara otomatis menghitung rata-rata parameter HP, Attack, Defense, Speed, serta cakupan tipe elemen tim Anda."
    },
    {
      title: "🍇 Toko Berry & Peningkatan Nutrisi",
      icon: <ShoppingBag size={28} style={{ color: 'var(--accent-amber)' }} />,
      desc: "Gunakan PokéCoins hadiah kemenangan dari Arena untuk membeli Berry segar di Toko Berry. Pilih berry penguat stat pilihan Anda dan suapkan langsung ke Pokémon di dalam Skuad Impian Anda untuk meningkatkan statistik mereka secara permanen!"
    }
  ];

  // Render konten spesifik berdasarkan tab aktif
  const renderTabContent = () => {
    if (activeTab === 'dashboard') {
      if (!dashboardStats) return null;
      return (
        <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Baris Metrik Berwarna Glowing */}
          <div className="metrics-row">
            <div className="glass-card metric-card">
              <div className="metric-icon-box" style={{ background: 'linear-gradient(135deg, #00f2fe, #4facfe)', boxShadow: '0 0 15px rgba(0, 242, 254, 0.3)' }}>
                <Activity size={24} />
              </div>
              <div className="metric-details">
                <h3>{dashboardStats.total}</h3>
                <p>Spesies Sinkron</p>
              </div>
            </div>

            <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => handleSelectPokemon(dashboardStats.highestBST)}>
              <div className="metric-icon-box" style={{ background: 'linear-gradient(135deg, #7f00ff, #e100ff)', boxShadow: '0 0 15px rgba(127, 0, 255, 0.3)' }}>
                <Award size={24} />
              </div>
              <div className="metric-details">
                <h3 style={{ fontSize: '18px', textTransform: 'capitalize' }}>{dashboardStats.highestBST.name}</h3>
                <p>Kandidat Terkuat (BST: {dashboardStats.highestBST.stats.reduce((a,c)=>a+c.value,0)})</p>
              </div>
            </div>

            <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => { handleSelectPokemon(dashboardStats.heavyweight); setDetailTab('info'); }}>
              <div className="metric-icon-box" style={{ background: 'linear-gradient(135deg, #f5a623, #f8e71c)', boxShadow: '0 0 15px rgba(245, 166, 35, 0.3)' }}>
                <Scale size={24} />
              </div>
              <div className="metric-details">
                <h3 style={{ fontSize: '18px', textTransform: 'capitalize' }}>{dashboardStats.heavyweight.name}</h3>
                <p>Juara Kelas Berat ({dashboardStats.heavyweight.weight} kg)</p>
              </div>
            </div>

            <div className="glass-card metric-card" style={{ cursor: 'pointer' }} onClick={() => handleSelectPokemon(dashboardStats.speeddemon)}>
              <div className="metric-icon-box" style={{ background: 'linear-gradient(135deg, #ff007f, #ff003b)', boxShadow: '0 0 15px rgba(255, 0, 127, 0.3)' }}>
                <Zap size={24} />
              </div>
              <div className="metric-details">
                <h3 style={{ fontSize: '18px', textTransform: 'capitalize' }}>{dashboardStats.speeddemon.name}</h3>
                <p>Iblis Kecepatan ({dashboardStats.speeddemon.stats.find(s=>s.name==='speed')?.value} Spd)</p>
              </div>
            </div>
          </div>

          {/* Grid Utama Dashboard */}
          <div className="dashboard-grid">
            {/* Kiri: Diagram Distribusi Elemen */}
            <div className="glass-card">
              <div className="chart-card-header">
                <h2>Analisis Distribusi Elemen Primer</h2>
                <span className="type-badge" style={{ background: 'var(--accent-cyan)' }}>SINKRONISASI AKTIF</span>
              </div>
              <div className="types-bars-container">
                {dashboardStats.topTypes.map(({ type, count }) => {
                  const percent = Math.round((count / dashboardStats.total) * 100);
                  const config = TYPE_CONFIGS[type] || { color: '#fff', glow: 'rgba(255,255,255,0.1)', namaIndo: type };
                  return (
                    <div key={type} className="type-progress-row">
                      <div className="type-progress-label">
                        <span className="type-badge" style={{ background: config.color, width: '80px', textAlign: 'center', display: 'inline-block' }}>
                          {config.namaIndo}
                        </span>
                      </div>
                      <div className="type-progress-track">
                        <div 
                          className="type-progress-bar" 
                          style={{ 
                            width: `${percent * 3.5}%`,
                            maxWidth: '100%',
                            background: `linear-gradient(90deg, ${config.color}, ${config.color}dd)`, 
                            boxShadow: `0 0 8px ${config.glow}` 
                          }}
                        />
                      </div>
                      <div className="type-progress-val">
                        {count} <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>({percent}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FITUR BARU: Interaktif Panduan Penggunaan Langsung di Dashboard */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="glass-card welcome-widget" style={{ padding: '20px', minHeight: '300px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
                    📖 PANDUAN PENGGUNAAN POKÉDASH
                  </h3>
                  <div className="coin-badge" style={{ padding: '4px 10px', fontSize: '11px' }}>
                    🪙 {coins} Coins
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                  {[0, 1, 2, 3].map((step) => (
                    <button
                      key={step}
                      onClick={() => setTutorialStep(step)}
                      style={{
                        flex: 1,
                        padding: '6px',
                        borderRadius: '6px',
                        border: '1px solid var(--glass-border)',
                        background: tutorialStep === step ? 'var(--accent-cyan)' : 'var(--bg-tertiary)',
                        color: tutorialStep === step ? '#0b0c10' : 'var(--text-secondary)',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      Tahap {step + 1}
                    </button>
                  ))}
                </div>

                <div className="glass-card" style={{ background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {TUTORIAL_STEPS[tutorialStep].icon}
                    <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#fff' }}>
                      {TUTORIAL_STEPS[tutorialStep].title}
                    </h4>
                  </div>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.4' }}>
                    {TUTORIAL_STEPS[tutorialStep].desc}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
                  <button 
                    className="welcome-widget-btn" 
                    style={{ fontSize: '11px', padding: '8px 16px', background: 'rgba(255,255,255,0.1)', color: '#fff', boxShadow: 'none' }}
                    onClick={() => setHelpModalOpen(true)}
                  >
                    Bantuan Trainer Red
                  </button>
                  <button 
                    className="welcome-widget-btn" 
                    style={{ fontSize: '11px', padding: '8px 16px' }}
                    onClick={() => {
                      const tabSequence = ['pokedex', 'comparison', 'team', 'shop'];
                      setActiveTab(tabSequence[tutorialStep]);
                    }}
                  >
                    Buka Fitur &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Baris Bawah: Peringkat Top & Preview Skuad */}
          <div className="dashboard-grid" style={{ gridTemplateColumns: '1.2fr 1.8fr' }}>
            {/* Papan Peringkat Kandidat Apex */}
            <div className="glass-card">
              <div className="chart-card-header" style={{ marginBottom: '16px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Award size={20} style={{ color: 'var(--accent-amber)' }} /> Kandidat Apex Terkuat</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {bstLeaderboard.map((poke, index) => {
                  const firstType = poke.types[0];
                  const config = TYPE_CONFIGS[firstType] || { color: 'var(--accent-cyan)', namaIndo: firstType };
                  return (
                    <div 
                      key={poke.id} 
                      className="profile-card" 
                      style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '0.2s' }}
                      onClick={() => handleSelectPokemon(poke)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontStyle: 'italic', fontWeight: '800', width: '20px', color: 'var(--text-muted)' }}>
                          #{index + 1}
                        </div>
                        <img src={poke.image} alt={poke.name} style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
                        <div>
                          <h4 style={{ textTransform: 'capitalize', fontSize: '14px' }}>{poke.name}</h4>
                          <span style={{ fontSize: '10px', color: config.color, fontWeight: '700', textTransform: 'uppercase' }}>
                            {poke.types.map(t => TYPE_CONFIGS[t]?.namaIndo || t).join(' / ')}
                          </span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)' }}>
                          {poke.bst} BST
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Preview Skuad Impian */}
            <div className="glass-card">
              <div className="chart-card-header" style={{ marginBottom: '16px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Users size={20} style={{ color: 'var(--accent-cyan)' }} /> Skuad Pertempuran</h2>
                {team.filter(Boolean).length > 0 && (
                  <button onClick={() => setActiveTab('team')} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                    Lihat Analisis Lengkap
                  </button>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px', minHeight: '110px' }}>
                {team.map((slot, index) => {
                  if (!slot) {
                    return (
                      <div key={index} className="team-slot" style={{ height: '110px', borderStyle: 'dashed', borderRadius: '12px', gap: '8px' }} onClick={() => setActiveTab('team')}>
                        <Plus size={16} style={{ color: 'var(--text-muted)' }} />
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Slot {index + 1}</span>
                      </div>
                    );
                  }
                  const firstType = slot.types[0];
                  const config = TYPE_CONFIGS[firstType] || { color: '#fff', glow: 'rgba(255,255,255,0.1)' };
                  return (
                    <div 
                      key={index} 
                      className="glass-card" 
                      style={{ 
                        height: '110px', 
                        padding: '10px', 
                        borderRadius: '12px', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        borderColor: config.color,
                        boxShadow: `0 0 10px ${config.glow}`
                      }}
                    >
                      <img src={slot.image} alt={slot.name} style={{ width: '45px', height: '45px', objectFit: 'contain' }} />
                      <span style={{ fontSize: '11px', textTransform: 'capitalize', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', textAlign: 'center', marginTop: '4px' }}>
                        {slot.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'pokedex') {
      return (
        <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Toolbar Pencarian, Penyaringan, dan Urutan */}
          <div className="glass-card filters-wrapper">
            <div className="search-bar-container">
              <div className="search-input-wrapper">
                <Search />
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Cari Pokémon berdasarkan nama atau Nomor Indeks Nasional..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="filter-selects">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1 }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Klasifikasi Elemen</span>
                <select 
                  className="custom-select"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="all">Semua Jenis Elemen</option>
                  {Object.entries(TYPE_CONFIGS).map(([type, config]) => (
                    <option key={type} value={type}>{config.namaIndo.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexGrow: 1 }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Parameter Urutan Intel</span>
                <select 
                  className="custom-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="id-asc">Nomor Indeks (Meningkat)</option>
                  <option value="id-desc">Nomor Indeks (Menurun)</option>
                  <option value="name-asc">Nama Alfabet (A - Z)</option>
                  <option value="name-desc">Nama Alfabet (Z - A)</option>
                  <option value="bst-desc">Total Stat Dasar (Tertinggi)</option>
                  <option value="speed-desc">Kelincahan Tempur (Speed Tercepat)</option>
                  <option value="attack-desc">Daya Serang (Attack Terkuat)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Info Hasil Filter */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              Ditemukan <strong style={{ color: 'var(--text-primary)' }}>{filteredPokemonList.length}</strong> entri spesies yang cocok.
            </p>
            {(searchQuery || selectedType !== 'all') && (
              <button 
                onClick={() => { setSearchQuery(''); setSelectedType('all'); setSortBy('id-asc'); }}
                className="theme-toggle-btn"
                style={{ padding: '6px 14px', borderRadius: '50px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <RotateCcw size={12} /> Atur Ulang Query
              </button>
            )}
          </div>

          {/* Kisi Indeks Kartu Pokemon */}
          {filteredPokemonList.length === 0 ? (
            <div className="glass-card empty-state">
              <BookOpen size={48} />
              <h2>Indeks Spesies Tidak Ditemukan</h2>
              <p>Coba sesuaikan parameter pencarian atau saringan tipe elemen Anda.</p>
            </div>
          ) : (
            <div className="pokemon-grid">
              {filteredPokemonList.map((poke) => {
                const primaryType = poke.types[0];
                const config = TYPE_CONFIGS[primaryType] || { color: '#7f00ff', glow: 'rgba(127,0,255,0.2)', namaIndo: primaryType };
                return (
                  <div 
                    key={poke.id} 
                    className="pokemon-card"
                    style={{ 
                      '--card-glow-color': config.color,
                      '--card-glow-opacity-color': config.glow 
                    }}
                    onClick={() => handleSelectPokemon(poke)}
                  >
                    <div className="pokemon-card-id">#{String(poke.id).padStart(3, '0')}</div>
                    
                    <div className="pokemon-card-image-container">
                      <div className="pokemon-card-image-bg" />
                      <img src={poke.image} alt={poke.name} className="pokemon-card-image" loading="lazy" />
                    </div>

                    <h3 className="pokemon-card-name">{poke.name}</h3>

                    <div className="pokemon-card-types">
                      {poke.types.map(t => {
                        const tc = TYPE_CONFIGS[t] || { color: '#A8A77A', namaIndo: t };
                        return (
                          <span key={t} className="type-badge" style={{ background: tc.color }}>
                            {tc.namaIndo}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'comparison') {
      return (
        <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Panel Konfigurasi Simulasi & Komparasi */}
          <div className="glass-card comparison-setup">
            {/* Kiri: Pilihan A */}
            <div className="selector-box">
              <span className="type-badge" style={{ background: 'var(--accent-blue)', marginBottom: '8px' }}>Kandidat Alpha</span>
              <div className="comp-poke-avatar">
                {compareLeft ? (
                  <img src={compareLeft.image} alt={compareLeft.name} className={battleLeftClass} />
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>Belum Ada Pilihan</div>
                )}
              </div>
              <h3 style={{ textTransform: 'capitalize', fontSize: '20px', fontWeight: '700', margin: '12px 0 6px' }}>
                {compareLeft ? compareLeft.name : "Pilih Pokémon"}
              </h3>
              <select 
                className="custom-select comp-select"
                value={compareLeft ? compareLeft.id : ''}
                disabled={battleActive}
                onChange={(e) => setCompareLeft(pokemonList.find(p => p.id === parseInt(e.target.value)))}
              >
                {pokemonList.map(p => (
                  <option key={p.id} value={p.id}>{String(p.id).padStart(3, '0')} - {p.name.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* versus */}
            <div className="versus-divider">VS</div>

            {/* Kanan: Pilihan B */}
            <div className="selector-box">
              <span className="type-badge" style={{ background: 'var(--accent-pink)', marginBottom: '8px' }}>Kandidat Beta</span>
              <div className="comp-poke-avatar">
                {compareRight ? (
                  <img src={compareRight.image} alt={compareRight.name} className={battleRightClass} />
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>Belum Ada Pilihan</div>
                )}
              </div>
              <h3 style={{ textTransform: 'capitalize', fontSize: '20px', fontWeight: '700', margin: '12px 0 6px' }}>
                {compareRight ? compareRight.name : "Pilih Pokémon"}
              </h3>
              <select 
                className="custom-select comp-select"
                value={compareRight ? compareRight.id : ''}
                disabled={battleActive}
                onChange={(e) => setCompareRight(pokemonList.find(p => p.id === parseInt(e.target.value)))}
              >
                {pokemonList.map(p => (
                  <option key={p.id} value={p.id}>{String(p.id).padStart(3, '0')} - {p.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Arena Simulasi Tempur Turn-Based */}
          {compareLeft && compareRight && (
            <div className="battle-arena-card">
              <div className="chart-card-header" style={{ marginBottom: '0px' }}>
                <h2>⚔️ Arena Simulasi Tempur</h2>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="coin-badge" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    🪙 {coins} Coins
                  </div>
                  {!battleActive ? (
                    <button className="welcome-widget-btn" onClick={startBattleSimulation}>
                      Mulai Simulasi Tempur
                    </button>
                  ) : (
                    <span className="type-badge" style={{ background: 'var(--accent-pink)', animation: 'float 2s infinite' }}>SIMULASI SEDANG BERJALAN...</span>
                  )}
                </div>
              </div>

              {/* Tampilan Visual Arena Tempur */}
              <div className="battle-stage">
                {/* Petarung Kiri */}
                <div className="battle-combatant">
                  <div className="battle-sprite-box">
                    <img src={compareLeft.image} alt={compareLeft.name} className={battleLeftClass} />
                  </div>
                  <h4 style={{ textTransform: 'capitalize', fontWeight: '700', fontSize: '15px' }}>{compareLeft.name}</h4>
                  <div className="battle-hp-bar-outer">
                    <div 
                      className={`battle-hp-bar-inner ${hpLeft < (hpMaxLeft * 0.3) ? 'low' : ''}`}
                      style={{ width: `${(hpLeft / hpMaxLeft) * 100}%` }}
                    />
                  </div>
                  <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'var(--text-muted)' }}>HP: {hpLeft} / {hpMaxLeft}</span>
                </div>

                <div className="battle-versus-title">VS</div>

                {/* Petarung Kanan */}
                <div className="battle-combatant">
                  <div className="battle-sprite-box">
                    <img src={compareRight.image} alt={compareRight.name} className={battleRightClass} />
                  </div>
                  <h4 style={{ textTransform: 'capitalize', fontWeight: '700', fontSize: '15px' }}>{compareRight.name}</h4>
                  <div className="battle-hp-bar-outer">
                    <div 
                      className={`battle-hp-bar-inner ${hpRight < (hpMaxRight * 0.3) ? 'low' : ''}`}
                      style={{ width: `${(hpRight / hpMaxRight) * 100}%` }}
                    />
                  </div>
                  <span style={{ fontSize: '12px', fontStyle: 'italic', color: 'var(--text-muted)' }}>HP: {hpRight} / {hpMaxRight}</span>
                </div>
              </div>

              {/* Log Jalannya Simulasi */}
              {battleLog.length > 0 && (
                <div className="battle-logs-container">
                  {battleLog.map((log, idx) => (
                    <div key={idx} className="battle-log-line">{log}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Perbandingan Stats Tradisional */}
          {compareLeft && compareRight && (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="chart-card-header" style={{ marginBottom: '10px' }}>
                <h2>Matriks Perbandingan Performa Tempur</h2>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <span className="type-badge" style={{ background: 'linear-gradient(to right, var(--accent-cyan), var(--accent-blue))' }}>
                    {compareLeft.name} (Alpha)
                  </span>
                  <span className="type-badge" style={{ background: 'linear-gradient(to right, var(--accent-pink), var(--accent-purple))' }}>
                    {compareRight.name} (Beta)
                  </span>
                </div>
              </div>

              <div className="comparison-chart-wrapper">
                {['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'].map(statName => {
                  const valLeft = compareLeft.stats.find(s => s.name === statName)?.value || 0;
                  const valRight = compareRight.stats.find(s => s.name === statName)?.value || 0;
                  const maxStat = 180; 
                  
                  const isLeftHigher = valLeft > valRight;
                  const isRightHigher = valRight > valLeft;
                  const diff = Math.abs(valLeft - valRight);

                  const displayNames = {
                    hp: 'HP Pool',
                    attack: 'Attack',
                    defense: 'Defense',
                    'special-attack': 'Sp. Atk',
                    'special-defense': 'Sp. Def',
                    speed: 'Speed'
                  };

                  return (
                    <div key={statName} className="comp-stat-row">
                      {/* Left Value & Bar */}
                      <div className="comp-stat-left">
                        <span className={`comp-stat-value ${isLeftHigher ? 'higher' : ''}`}>
                          {valLeft}
                          {isLeftHigher && diff > 0 && <span style={{ fontSize: '11px', display: 'block', color: 'var(--accent-green)' }}>+{diff}</span>}
                        </span>
                        <div className="comp-stat-bar-container">
                          <div 
                            className="comp-stat-bar-fill left" 
                            style={{ 
                              width: `${(valLeft / maxStat) * 100}%`,
                              boxShadow: isLeftHigher ? '0 0 10px rgba(0, 242, 254, 0.4)' : 'none' 
                            }} 
                          />
                        </div>
                      </div>

                      {/* Middle Label */}
                      <div className="comp-stat-label">{displayNames[statName] || statName}</div>

                      {/* Right Bar & Value */}
                      <div className="comp-stat-right">
                        <div className="comp-stat-bar-container">
                          <div 
                            className="comp-stat-bar-fill right" 
                            style={{ 
                              width: `${(valRight / maxStat) * 100}%`,
                              boxShadow: isRightHigher ? '0 0 10px rgba(255, 0, 127, 0.4)' : 'none' 
                            }} 
                          />
                        </div>
                        <span className={`comp-stat-value ${isRightHigher ? 'higher' : ''}`}>
                          {valRight}
                          {isRightHigher && diff > 0 && <span style={{ fontSize: '11px', display: 'block', color: 'var(--accent-green)' }}>+{diff}</span>}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* BST Matchup */}
                {(() => {
                  const bstLeft = compareLeft.stats.reduce((a,c) => a + c.value, 0);
                  const bstRight = compareRight.stats.reduce((a,c) => a + c.value, 0);
                  const maxBST = 720;
                  const isLeftHigher = bstLeft > bstRight;
                  const isRightHigher = bstRight > bstLeft;
                  const diff = Math.abs(bstLeft - bstRight);

                  return (
                    <div className="comp-stat-row" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed var(--glass-border)' }}>
                      <div className="comp-stat-left">
                        <span className={`comp-stat-value ${isLeftHigher ? 'higher' : ''}`} style={{ fontSize: '18px' }}>
                          {bstLeft}
                          {isLeftHigher && diff > 0 && <span style={{ fontSize: '12px', display: 'block', color: 'var(--accent-green)' }}>+{diff}</span>}
                        </span>
                        <div className="comp-stat-bar-container" style={{ height: '14px' }}>
                          <div 
                            className="comp-stat-bar-fill left" 
                            style={{ 
                              width: `${(bstLeft / maxBST) * 100}%`,
                              boxShadow: isLeftHigher ? '0 0 15px rgba(0, 242, 254, 0.5)' : 'none' 
                            }} 
                          />
                        </div>
                      </div>

                      <div className="comp-stat-label" style={{ fontWeight: '800', color: 'var(--text-primary)' }}>BST (TOTAL)</div>

                      <div className="comp-stat-right">
                        <div className="comp-stat-bar-container" style={{ height: '14px' }}>
                          <div 
                            className="comp-stat-bar-fill right" 
                            style={{ 
                              width: `${(bstRight / maxBST) * 100}%`,
                              boxShadow: isRightHigher ? '0 0 15px rgba(255, 0, 127, 0.5)' : 'none' 
                            }} 
                          />
                        </div>
                        <span className={`comp-stat-value ${isRightHigher ? 'higher' : ''}`} style={{ fontSize: '18px' }}>
                          {bstRight}
                          {isRightHigher && diff > 0 && <span style={{ fontSize: '12px', display: 'block', color: 'var(--accent-green)' }}>+{diff}</span>}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Ukuran Tubuh & Dimensi */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '16px' }}>
                <div className="bio-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Perbandingan Berat</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{compareLeft.name}: {compareLeft.weight} kg</span>
                    <span style={{ fontWeight: '800', color: 'var(--accent-cyan)' }}>
                      {compareLeft.weight > compareRight.weight ? `Lebih Berat ${(compareLeft.weight - compareRight.weight).toFixed(1)}kg` : 
                       compareRight.weight > compareLeft.weight ? `Lebih Ringan ${(compareRight.weight - compareLeft.weight).toFixed(1)}kg` : 'Berat Identik'}
                    </span>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{compareRight.name}: {compareRight.weight} kg</span>
                  </div>
                </div>

                <div className="bio-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Perbandingan Tinggi</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{compareLeft.name}: {compareLeft.height} m</span>
                    <span style={{ fontWeight: '800', color: 'var(--accent-pink)' }}>
                      {compareLeft.height > compareRight.height ? `Lebih Tinggi ${(compareLeft.height - compareRight.height).toFixed(2)}m` : 
                       compareRight.height > compareLeft.height ? `Lebih Pendek ${(compareRight.height - compareLeft.height).toFixed(2)}m` : 'Tinggi Identik'}
                    </span>
                    <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>{compareRight.name}: {compareRight.height} m</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'team') {
      return (
        <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Header Skuad */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>Susun Skuad Impian Pertempuran</h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>Kerahkan hingga 6 kandidat untuk dievaluasi keseimbangan stats agregat dan cakupan kekuatan tipe elemen mereka.</p>
            </div>
            {team.filter(Boolean).length > 0 && (
              <button 
                onClick={handleClearTeam}
                className="theme-toggle-btn"
                style={{ background: 'rgba(255, 0, 127, 0.1)', color: 'var(--accent-pink)', borderColor: 'rgba(255, 0, 127, 0.2)', padding: '10px 20px', borderRadius: '50px' }}
              >
                <Trash2 size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Kosongkan Skuad
              </button>
            )}
          </div>

          {/* 6 Grid Slot Skuad */}
          <div className="team-grid">
            {team.map((slot, index) => {
              if (!slot) {
                return (
                  <div key={index} className="team-slot" onClick={() => handleOpenTeamModal(index)}>
                    <div className="add-slot-btn">
                      <Plus size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: '700' }}>Slot {index + 1}</h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Klik untuk Pasang</p>
                    </div>
                  </div>
                );
              }

              const primaryType = slot.types[0];
              const config = TYPE_CONFIGS[primaryType] || { color: '#00f2fe', glow: 'rgba(0, 242, 254, 0.2)' };

              return (
                <div 
                  key={index} 
                  className="team-slot team-slot-active"
                  style={{
                    borderColor: config.color,
                    boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.25), 0 0 15px ${config.glow}`
                  }}
                >
                  <button className="remove-slot-btn" onClick={(e) => handleRemoveFromTeam(index, e)}>
                    <X size={14} />
                  </button>

                  <img src={slot.image} alt={slot.name} className="team-slot-image" />
                  <h4 className="team-slot-name">{slot.name}</h4>
                  
                  <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                    {slot.types.map(t => {
                      const tc = TYPE_CONFIGS[t] || { color: '#fff', namaIndo: t };
                      return (
                        <span key={t} className="type-badge team-slot-type" style={{ background: tc.color }}>
                          {tc.namaIndo}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Analisis Agregat Skuad */}
          {teamAggregates ? (
            <div className="team-stats-panel tab-fade-in">
              {/* Kiri: Stats Kompetensi */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="chart-card-header" style={{ marginBottom: '4px' }}>
                  <h2>Matriks Kompetensi Skuad</h2>
                </div>
                
                <div className="team-aggregate-grid">
                  <div className="team-aggregate-card">
                    <span className="team-aggregate-val">{teamAggregates.avgHP}</span>
                    <span className="team-aggregate-label">Avg HP Pool</span>
                  </div>
                  <div className="team-aggregate-card">
                    <span className="team-aggregate-val">{teamAggregates.avgAtk}</span>
                    <span className="team-aggregate-label">Avg Daya Serang (Attack)</span>
                  </div>
                  <div className="team-aggregate-card">
                    <span className="team-aggregate-val">{teamAggregates.avgDef}</span>
                    <span className="team-aggregate-label">Avg Tameng (Defense)</span>
                  </div>
                  <div className="team-aggregate-card">
                    <span className="team-aggregate-val">{teamAggregates.avgSpd}</span>
                    <span className="team-aggregate-label">Avg Kelincahan (Speed)</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px dashed var(--glass-border)', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Total Beban Berat Skuad</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{teamAggregates.totalWeight} kg</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Tinggi Rata-rata Skuad</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{teamAggregates.avgHeight} m</strong>
                  </div>
                </div>
              </div>

              {/* Kanan: Cakupan Elemen */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="chart-card-header" style={{ marginBottom: '4px' }}>
                  <h2>Analisis Cakupan Elemen</h2>
                  <span className="type-badge" style={{ background: 'var(--accent-green)' }}>{teamAggregates.uniqueTypesCount} Tipe Terliput</span>
                </div>

                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  Skuad Anda mendemonstrasikan penguasaan elemen taktis pada klasifikasi sektor berikut. Skuad yang seimbang memiliki elemen beraneka ragam untuk meng-counter ketahanan musuh.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                  {teamAggregates.types.map(t => {
                    const config = TYPE_CONFIGS[t] || { color: '#A8A77A', namaIndo: t };
                    return (
                      <span 
                        key={t} 
                        className="type-badge" 
                        style={{ 
                          background: config.color, 
                          padding: '8px 16px', 
                          fontSize: '13px', 
                          borderRadius: '8px', 
                          letterSpacing: '1px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        {config.namaIndo}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card empty-state" style={{ padding: '60px' }}>
              <Users size={48} />
              <h2>Skuad Kosong</h2>
              <p>Klik pada slot kosong di atas untuk mencari data dan menugaskan Pokémon ke skuad Anda.</p>
            </div>
          )}
        </div>
      );
    }

    // Toko Berry Pelatih & Inventory Mini-Game
    if (activeTab === 'shop') {
      const activeTeamMembers = team.map((p, idx) => ({ poke: p, idx })).filter(x => x.poke !== null);
      return (
        <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Header Belanja */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>🍇 Toko Berry & Penguat Taktis</h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>Beli Berry organik menggunakan koin dan beri makan anggota Skuad Impian Anda untuk memperkuat stats mereka secara permanen!</p>
            </div>
            <div className="coin-badge" style={{ fontSize: '15px', padding: '10px 20px' }}>
              🪙 {coins} PokéCoins
            </div>
          </div>

          {activeTeamMembers.length === 0 ? (
            <div className="glass-card empty-state" style={{ padding: '60px' }}>
              <Users size={48} />
              <h2>Skuad Kosong!</h2>
              <p>Anda harus memasang Pokémon di Skuad Impian terlebih dahulu sebelum bisa memberikan mereka makan Berry.</p>
              <button className="welcome-widget-btn" onClick={() => setActiveTab('team')}>
                Pasang Skuad &rarr;
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' }}>
              {BERRY_SHOP_ITEMS.map((berry) => (
                <div key={berry.id} className="berry-card glass-card">
                  <div>
                    <div className="berry-img-container">
                      <img src={berry.img} alt={berry.name} />
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: '800', textAlign: 'center', margin: '12px 0 6px' }}>{berry.name}</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', minHeight: '36px' }}>{berry.desc}</p>
                  </div>
                  
                  <div className="feed-selector-wrapper">
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>BERI MAKAN KEPADA:</span>
                    <select 
                      className="custom-select" 
                      style={{ padding: '8px 12px', fontSize: '13px' }}
                      defaultValue=""
                      onChange={(e) => {
                        const targetIdx = e.target.value;
                        if (targetIdx !== "") {
                          buyAndFeedBerry(berry, parseInt(targetIdx));
                          e.target.value = ""; 
                        }
                      }}
                    >
                      <option value="">-- Pilih Anggota Skuad --</option>
                      {activeTeamMembers.map(item => (
                        <option key={item.idx} value={item.idx}>{item.poke.name.toUpperCase()} (Slot {item.idx + 1})</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '12px', marginTop: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-amber)' }}>🪙 {berry.price} Coins</span>
                    <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)' }}>+{berry.bonus} {berry.stat.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <>
      {/* Orbs Background */}
      <div className="bg-glow-orb-1" />
      <div className="bg-glow-orb-2" />

      {/* Navigasi Panel Kiri */}
      <aside className="sidebar">
        <div>
          {/* Logo Header */}
          <div className="sidebar-logo">
            <div className="logo-icon-container">
              <img 
                src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" 
                alt="Pokéball Logo" 
                className="logo-pokeball" 
              />
            </div>
            <div className="logo-text">
              Poké<span>Dash</span>
            </div>
          </div>

          {/* Tombol Menu */}
          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => { setActiveTab('dashboard'); setSelectedPokemon(null); }}
            >
              <Activity />
              <span>Ringkasan</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'pokedex' ? 'active' : ''}`}
              onClick={() => { setActiveTab('pokedex'); setSelectedPokemon(null); }}
            >
              <BookOpen />
              <span>Pokédex Kanto</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'comparison' ? 'active' : ''}`}
              onClick={() => { setActiveTab('comparison'); setSelectedPokemon(null); }}
            >
              <GitCompare />
              <span>Arena & Komparasi</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'team' ? 'active' : ''}`}
              onClick={() => { setActiveTab('team'); setSelectedPokemon(null); }}
            >
              <Users />
              <span>Skuad Impian</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'shop' ? 'active' : ''}`}
              onClick={() => { setActiveTab('shop'); setSelectedPokemon(null); }}
            >
              <ShoppingBag />
              <span>Toko Berry</span>
            </button>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="sidebar-footer">
          <button 
            className="theme-toggle-btn" 
            style={{ background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent-cyan)', borderColor: 'rgba(0, 242, 254, 0.2)', marginBottom: '8px' }}
            onClick={() => setHelpModalOpen(true)}
          >
            <HelpCircle size={16} /> <span>Bantuan / Panduan</span>
          </button>

          <button className="theme-toggle-btn" onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? (
              <>
                <Sun size={16} /> <span>Protokol Terang</span>
              </>
            ) : (
              <>
                <Moon size={16} /> <span>Protokol Gelap</span>
              </>
            )}
          </button>
          
          <div className="profile-card">
            <div className="profile-avatar">TR</div>
            <div className="profile-info">
              <h4>Pelatih Red</h4>
              <p>Juara Liga Kanto</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Konten Utama Halaman */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-title-area">
            <h1>
              {activeTab === 'dashboard' && "Pusat Komando Tempur"}
              {activeTab === 'pokedex' && "Basis Data Indeks Nasional"}
              {activeTab === 'comparison' && "Simulasi & Perbandingan"}
              {activeTab === 'team' && "Skuad Impian Utama"}
              {activeTab === 'shop' && "Toko Berry & Nutrisi"}
            </h1>
            <p>
              {activeTab === 'dashboard' && "Statistik ringkasan terpadu, bagan distribusi, dan kandidat Apex."}
              {activeTab === 'pokedex' && "Eksplorasi taktis, stats spesifik, jurus pertarungan, dan filter elemen."}
              {activeTab === 'comparison' && "Simulasikan pertandingan turn-based antar Pokémon atau bandingkan stat tempur secara presisi."}
              {activeTab === 'team' && "Atur formasi skuad, hitung rata-rata stats kompetensi, dan periksa sebaran tipe."}
              {activeTab === 'shop' && "Beli Berry bergizi tinggi untuk meningkatkan parameter stats Pokémon Anda."}
            </p>
          </div>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              onClick={() => setHelpModalOpen(true)}
              className="theme-toggle-btn"
              style={{ background: 'none', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <HelpCircle size={14} style={{ color: 'var(--accent-cyan)' }} /> Panduan Cepat
            </button>
            <span className="type-badge" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)', display: 'inline-flex', alignItems: 'center', gap: '6px', height: 'fit-content', padding: '8px 16px', fontSize: '13px' }}>
              <Sparkles size={14} style={{ color: 'var(--accent-cyan)' }} /> V2.6 TUTOR
            </span>
          </div>
        </header>

        {/* loader dan Error */}
        {loading ? (
          <div className="glass-card loading-container">
            <div className="spinner" />
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>Mensinkronkan Data Intelijen Pokédex</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '400px', textAlign: 'center' }}>
              Mengunduh ilustrasi resolusi tinggi dan parameter stats dari server pusat...
            </p>
            <div className="type-progress-track" style={{ width: '300px', height: '6px', marginTop: '8px' }}>
              <div className="type-progress-bar" style={{ width: `${loadingProgress}%`, background: 'var(--accent-cyan)' }} />
            </div>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--accent-cyan)' }}>{loadingProgress}% SELESAI</span>
          </div>
        ) : error ? (
          <div className="glass-card empty-state" style={{ padding: '60px' }}>
            <X size={48} style={{ color: 'var(--accent-pink)' }} />
            <h2>Sinkronisasi Intelijen Gagal</h2>
            <p>{error}</p>
            <button className="welcome-widget-btn" onClick={() => window.location.reload()}>
              Ulangi Sinkronisasi
            </button>
          </div>
        ) : (
          renderTabContent()
        )}
      </main>

      {/* Modal Detail Spesies Slide-out */}
      {selectedPokemon && (
        <div className="modal-overlay" onClick={() => setSelectedPokemon(null)}>
          <div className="modal-content detail-layout glass-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', width: '90%' }}>
            <div className="detail-visuals">
              <div className="detail-image-box" style={{ '--card-glow-opacity-color': TYPE_CONFIGS[selectedPokemon.types[0]]?.glow || 'rgba(0,242,254,0.1)' }}>
                <button 
                  style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  onClick={() => setSelectedPokemon(null)}
                >
                  <X size={16} style={{ margin: 'auto' }} />
                </button>
                <img src={selectedPokemon.image} alt={selectedPokemon.name} className="detail-image-large" />
              </div>

              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-muted)' }}>#{String(selectedPokemon.id).padStart(3, '0')}</span>
                <h2 style={{ textTransform: 'capitalize', fontSize: '28px', fontWeight: '800', fontFamily: 'var(--font-heading)', margin: '4px 0 12px' }}>
                  {selectedPokemon.name}
                </h2>
                <div className="detail-badges" style={{ justifyContent: 'center' }}>
                  {selectedPokemon.types.map(t => {
                    const tc = TYPE_CONFIGS[t] || { color: '#fff', namaIndo: t };
                    return (
                      <span key={t} className="type-badge" style={{ background: tc.color, padding: '6px 14px', fontSize: '12px' }}>
                        {tc.namaIndo}
                      </span>
                    );
                  })}
                </div>
                
                {/* Deskripsi Taktis Spesies (fetched from pokemon-species endpoint) */}
                <div style={{
                  background: 'rgba(0, 0, 0, 0.25)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  marginTop: '16px',
                  fontSize: '12.5px',
                  color: 'var(--text-secondary)',
                  lineHeight: '1.5',
                  textAlign: 'left',
                  width: '100%'
                }}>
                  <strong style={{ color: 'var(--accent-cyan)', display: 'block', fontSize: '10px', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}>
                    Deskripsi Intel Taktis (Spesies API)
                  </strong>
                  {loadingDescription ? (
                    <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Mengkoneksikan satelit database...</span>
                  ) : pokemonDescription || 'Memuat profil intelijen spesies...'}
                </div>
              </div>

              <div className="detail-bio">
                <div className="bio-card">
                  <Ruler />
                  <div className="bio-card-val">{selectedPokemon.height} m</div>
                  <div className="bio-card-label">Tinggi</div>
                </div>
                <div className="bio-card">
                  <Scale />
                  <div className="bio-card-val">{selectedPokemon.weight} kg</div>
                  <div className="bio-card-label">Berat</div>
                </div>
                <div className="bio-card">
                  <Award />
                  <div className="bio-card-val">{selectedPokemon.stats.reduce((a,c)=>a+c.value,0)}</div>
                  <div className="bio-card-label">Total BST</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="tabs-header">
                <button 
                  className={`tab-btn ${detailTab === 'stats' ? 'active' : ''}`}
                  onClick={() => setDetailTab('stats')}
                >
                  Analisis Parameter Stat
                </button>
                <button 
                  className={`tab-btn ${detailTab === 'info' ? 'active' : ''}`}
                  onClick={() => setDetailTab('info')}
                >
                  Log Logistik & Jurus
                </button>
              </div>

              {detailTab === 'stats' && (
                <div className="stats-container tab-fade-in">
                  {selectedPokemon.stats.map(stat => {
                    const maxVal = stat.name === 'hp' ? 250 : stat.name === 'speed' ? 180 : 160;
                    const percent = Math.min(100, Math.round((stat.value / maxVal) * 100));
                    
                    const statLabels = {
                      hp: 'HP Pool',
                      attack: 'Serangan (Atk)',
                      defense: 'Pertahanan (Def)',
                      'special-attack': 'Sp. Atk',
                      'special-defense': 'Sp. Def',
                      speed: 'Kecepatan (Spd)'
                    };

                    let barColorStart = 'var(--accent-blue)';
                    let barColorEnd = 'var(--accent-cyan)';
                    if (stat.name === 'attack' || stat.name === 'special-attack') {
                      barColorStart = 'var(--accent-pink)';
                      barColorEnd = 'var(--accent-purple)';
                    } else if (stat.name === 'defense' || stat.name === 'special-defense') {
                      barColorStart = '#4facfe';
                      barColorEnd = '#00ff87';
                    }

                    return (
                      <div key={stat.name} className="stat-bar-row">
                        <span className="stat-label" style={{ fontSize: '12px' }}>{statLabels[stat.name] || stat.name}</span>
                        <span className="stat-val">{stat.value}</span>
                        <div className="stat-track">
                          <div 
                            className="stat-fill" 
                            style={{ 
                              width: `${percent}%`,
                              '--stat-color-start': barColorStart,
                              '--stat-color-end': barColorEnd
                            }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {detailTab === 'info' && (
                <div className="tab-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
                      Kemampuan Genetis Primer (Abilities)
                    </h4>
                    <div className="abilities-list">
                      {selectedPokemon.abilities.map(a => (
                        <span key={a} className="ability-pill">{a}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
                      Katalog Jurus Pertarungan (Combat Moves)
                    </h4>
                    <div className="moves-grid">
                      {selectedPokemon.moves.map(m => (
                        <div key={m} className="move-pill">{m}</div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button 
                      className="welcome-widget-btn" 
                      style={{ flexGrow: 1, padding: '10px 16px', fontSize: '12px' }}
                      onClick={() => {
                        setCompareLeft(selectedPokemon);
                        setActiveTab('comparison');
                        setSelectedPokemon(null);
                      }}
                    >
                      Bandingkan sebagai Alpha
                    </button>
                    <button 
                      className="welcome-widget-btn" 
                      style={{ flexGrow: 1, padding: '10px 16px', fontSize: '12px', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', boxShadow: 'none' }}
                      onClick={() => {
                        setCompareRight(selectedPokemon);
                        setActiveTab('comparison');
                        setSelectedPokemon(null);
                      }}
                    >
                      Bandingkan sebagai Beta
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Overlay Tambah Anggota Skuad */}
      {searchModalOpen && (
        <div className="modal-overlay" onClick={() => { setSearchModalOpen(false); setModalSearchQuery(''); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Pilih Kandidat Skuad (Slot {teamSlotToSelect + 1})</h3>
              <button className="modal-close-btn" onClick={() => { setSearchModalOpen(false); setModalSearchQuery(''); }}>
                <X size={20} />
              </button>
            </div>

            <div className="search-input-wrapper" style={{ margin: '8px 0' }}>
              <Search />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Cari kandidat spesifikasi spesies berdasarkan nama atau ID..."
                value={modalSearchQuery}
                onChange={(e) => setModalSearchQuery(e.target.value)}
                autoFocus
              />
            </div>

            <div className="modal-search-results">
              {filteredModalList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                  Tidak ada spesies kandidat yang cocok.
                </div>
              ) : (
                filteredModalList.map(poke => {
                  const firstType = poke.types[0];
                  const color = TYPE_CONFIGS[firstType]?.color || 'var(--text-secondary)';
                  return (
                    <div 
                      key={poke.id} 
                      className="modal-search-item"
                      onClick={() => handleAddPokeToTeam(poke)}
                    >
                      <div className="modal-search-item-info">
                        <img src={poke.image} alt={poke.name} className="modal-search-item-img" />
                        <div>
                          <div className="modal-search-item-name">{poke.name}</div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>#{String(poke.id).padStart(3, '0')}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {poke.types.map(t => (
                          <span key={t} className="type-badge" style={{ background: TYPE_CONFIGS[t]?.color, fontSize: '10px' }}>
                            {TYPE_CONFIGS[t]?.namaIndo || t}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* FITUR BARU: Modal Petunjuk Penggunaan Detil (Bantuan Pengguna) */}
      {helpModalOpen && (
        <div className="modal-overlay" onClick={() => setHelpModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <HelpCircle style={{ color: 'var(--accent-cyan)' }} /> Pusat Bantuan & Cara Bermain
              </h3>
              <button className="modal-close-btn" onClick={() => setHelpModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
              <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
                <h4 style={{ color: 'var(--accent-cyan)', fontSize: '14px', fontWeight: '800', marginBottom: '4px' }}>
                  💡 Apa itu PokéDash?
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  PokéDash adalah dashboard interaktif berbasis data Kanto Pokédex. Di sini, Anda bukan hanya melihat statistik Pokémon, namun juga bisa melatih, mensimulasikan pertempuran, mengumpulkan PokéCoins, dan merancang skuad petarung terbaik Anda.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ color: '#fff', fontSize: '14px', fontWeight: '800' }}>
                  🛠️ Panduan Alur Fitur Aplikasi:
                </h4>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-cyan)', minWidth: '24px', textAlign: 'center', fontWeight: '800' }}>1</span>
                  <div>
                    <h5 style={{ fontSize: '13px', color: '#fff', fontWeight: '700' }}>Cari & Pelajari Pokémon</h5>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Buka tab **Pokédex Kanto**. Gunakan saringan tipe elemen (Api, Air, dll.) dan urutkan sesuai stats serangan atau kelincahan untuk menemukan Pokémon yang Anda cari.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-pink)', minWidth: '24px', textAlign: 'center', fontWeight: '800' }}>2</span>
                  <div>
                    <h5 style={{ fontSize: '13px', color: '#fff', fontWeight: '700' }}>Simulasikan Duel Tempur di Arena</h5>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Pilih tab **Arena & Komparasi**. Tentukan Pokémon Kiri (Alpha) dan Kanan (Beta). Klik tombol **Mulai Simulasi Tempur** untuk melihat jalannya pertarungan otomatis. Pemenangnya akan mendapat hadiah **+150 PokéCoins**!
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-purple)', minWidth: '24px', textAlign: 'center', fontWeight: '800' }}>3</span>
                  <div>
                    <h5 style={{ fontSize: '13px', color: '#fff', fontWeight: '700' }}>Susun Skuad Impian (Maksimal 6)</h5>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Buka tab **Skuad Impian**. Pasang Pokémon di slot yang tersedia. Anda dapat melihat statistik gabungan skuad Anda seperti rata-rata HP, serangan, pertahanan, kelincahan, serta sebaran tipe elemennya.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <span className="type-badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-amber)', minWidth: '24px', textAlign: 'center', fontWeight: '800' }}>4</span>
                  <div>
                    <h5 style={{ fontSize: '13px', color: '#fff', fontWeight: '700' }}>Beli Berry & Tingkatkan Stats Permanen</h5>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Setelah memiliki PokéCoins yang cukup dari memenangkan simulasi tempur, pilih tab **Toko Berry**. Beli Oran (HP), Cheri (Atk), Rawst (Def), atau Pecha Berry (Speed), lalu beri makan Pokémon di Skuad Impian Anda untuk meningkatkan statistik mereka secara permanen!
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.15)', borderRadius: '8px', padding: '12px', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                <Coins size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: '600' }}>
                  Tip Pelatih: Koin Anda saat ini adalah <strong>{coins} PokéCoins</strong>. Bandingkan Pokémon berulang-ulang di Arena untuk memenangkan pertempuran dan mengumpulkan koin tak terbatas!
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button 
                className="welcome-widget-btn" 
                onClick={() => setHelpModalOpen(false)}
              >
                Saya Mengerti, Mulai Bermain!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
