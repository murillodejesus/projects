import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Code2, 
  Calendar, 
  BookOpen, 
  Thermometer, 
  Newspaper, 
  CheckCircle, 
  Flame, 
  ExternalLink, 
  Activity,
  Github,
  GraduationCap,
  Share2,
  Clock,
  Save,
  Home
} from 'lucide-react';

const GrowthDashboard = () => {
  const [activeTab, setActiveTab] = useState('crescimento');
  const [habitCompleted, setHabitCompleted] = useState(false);
  const [streak, setStreak] = useState(7);
  const [studyTasks, setStudyTasks] = useState([
    { id: 1, text: 'Módulo Python - Hashtag', completed: false },
    { id: 2, text: 'Exercícios de React', completed: true },
    { id: 3, text: 'Leitura de documentação', completed: false },
  ]);
  const [linkedinPost, setLinkedinPost] = useState('');
  const [journalEntry, setJournalEntry] = useState('');
  
  const [weatherData, setWeatherData] = useState({
    temp: 24,
    condition: 'Carregando...',
    icon: '🌡️',
    city: ''
  });
  const [weatherLoading, setWeatherLoading] = useState(true);
  
  const [newsData, setNewsData] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  // ATUALIZADO: Estado do GitHub com estrutura rica para Tooltips
  const [githubState, setGithubState] = useState({
    cells: [], // Guardará { date, label, count, active }
    loading: true
  });

  // Carregar dados do localStorage ao montar
  useEffect(() => {
    const savedHabit = localStorage.getItem('habitCompleted');
    const savedStreak = localStorage.getItem('streak');
    const savedStudyTasks = localStorage.getItem('studyTasks');
    
    if (savedHabit) setHabitCompleted(JSON.parse(savedHabit));
    if (savedStreak) setStreak(parseInt(savedStreak));
    if (savedStudyTasks) setStudyTasks(JSON.parse(savedStudyTasks));
  }, []);

  // Buscar clima usando geolocalização
  useEffect(() => {
    const fetchWeather = async (lat, lon) => {
      try {
        const API_KEY = 'a4a06af33991963a798cf60be09f9906';
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt_br`
        );
        const data = await response.json();
        
        setWeatherData({
          temp: Math.round(data.main.temp),
          condition: data.weather[0].description,
          icon: getWeatherIcon(data.weather[0].main),
          city: data.name
        });
        setWeatherLoading(false);
      } catch (error) {
        console.error('Erro ao buscar clima:', error);
        setWeatherData({
          temp: '--',
          condition: 'Erro ao carregar',
          icon: '❌',
          city: ''
        });
        setWeatherLoading(false);
      }
    };

    const getWeatherIcon = (condition) => {
      const icons = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️',
      };
      return icons[condition] || '🌡️';
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Erro de geolocalização:', error);
          fetchWeather(-26.25, -49.38);
        }
      );
    } else {
      fetchWeather(-26.25, -49.38);
    }
  }, []);

  // Buscar notícias reais da Igreja em Português via RSS Oficial
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://noticias-br.aigrejadejesuscristo.org/rss');
        const data = await response.json();
        
        if (data.status === 'ok' && data.items && data.items.length > 0) {
          const formattedNews = data.items.slice(0, 3).map((item, index) => ({
            id: index,
            title: item.title,
            time: new Date(item.pubDate).toLocaleDateString('pt-BR'),
            link: item.link
          }));
          setNewsData(formattedNews);
        } else {
          throw new Error("Feed vazio ou bloqueado");
        }
      } catch (error) {
        console.error('Erro ao buscar notícias, ativando Plano B:', error);
        setNewsData([
          { 
            id: 1, 
            title: 'Não foi possível carregar as manchetes. Clique aqui para ir ao site.', 
            time: 'Agora', 
            link: 'https://noticias-br.aigrejadejesuscristo.org/' 
          }
        ]);
      } finally {
        setNewsLoading(false);
      }
    };

    fetchNews();
  }, []);

// NOVO: Buscar última atividade real no Strava
  useEffect(() => {
    const fetchStravaActivity = async () => {
      // O seu Token de Acesso (lembre-se que ele expira a cada 6 horas no painel do Strava)
      const accessToken = '69e28aae40021a0fb11d15f9028e4f8f43598bb5'; 

      try {
        const response = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=1', {
          headers: { Authorization: `Bearer ${accessToken}` }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.length > 0) {
            const lastActivity = data[0];
            
            // O Strava manda a distância em metros (dividimos por 1000)
            const distanceKm = (lastActivity.distance / 1000).toFixed(1) + ' km';
            
            // O Strava manda o tempo em segundos (convertendo para Minutos:Segundos)
            const minutes = Math.floor(lastActivity.moving_time / 60);
            const seconds = lastActivity.moving_time % 60;
            const durationFormatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;

            setStravaData({
              activity: lastActivity.name,
              distance: distanceKm,
              duration: durationFormatted,
              date: new Date(lastActivity.start_date).toLocaleDateString('pt-BR')
            });
          } else {
            setStravaData({ activity: 'Nenhuma atividade recente', distance: '-', duration: '-', date: '' });
          }
        } else {
          // Se o token expirar, ele avisa na tela
          setStravaData({ activity: 'Token do Strava Expirado', distance: '-', duration: '-', date: 'Atualize no código' });
        }
      } catch (error) {
        console.error('Erro ao buscar dados do Strava:', error);
        setStravaData({ activity: 'Erro de conexão', distance: '-', duration: '-', date: '' });
      }
    };

    fetchStravaActivity();
  }, []);

  // ATUALIZADO: Buscar atividade real no GitHub (Últimos 35 dias com Datas)
  useEffect(() => {
    const fetchGithubActivity = async () => {
      try {
        const username = 'murillodejesus'; 
        
        const response = await fetch(`https://api.github.com/users/${username}/events/public`);
        if (!response.ok) throw new Error("Usuário não encontrado");
        
        const events = await response.json();
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Gera um array com os últimos 35 dias exatos (com rótulos para o Tooltip)
        const cellsArray = Array.from({ length: 35 }, (_, i) => {
          const d = new Date(today);
          d.setDate(today.getDate() - (34 - i));
          
          // Formata a data: ex "24 mai"
          const dateLabel = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
          
          return {
            dateStr: d.toISOString().split('T')[0],
            label: dateLabel,
            count: 0,
            active: false
          };
        });

        // 2. Preenche os quadradinhos se houver atividade (commits, PRs, etc)
        events.forEach(event => {
          const eventDate = new Date(event.created_at);
          eventDate.setHours(0, 0, 0, 0);
          
          const diffTime = today.getTime() - eventDate.getTime();
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays >= 0 && diffDays < 35) {
            const index = 34 - diffDays;
            cellsArray[index].count += 1;
            cellsArray[index].active = true;
          }
        });

        setGithubState({ cells: cellsArray, loading: false });
      } catch (error) {
        console.error('Erro ao buscar GitHub:', error);
        setGithubState(prev => ({ ...prev, loading: false }));
      }
    };

    fetchGithubActivity();
  }, []);

  // Salvar hábito no localStorage
  const handleHabitToggle = () => {
    const newState = !habitCompleted;
    setHabitCompleted(newState);
    localStorage.setItem('habitCompleted', JSON.stringify(newState));
    
    if (newState) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      localStorage.setItem('streak', newStreak.toString());
    }
  };

  // Salvar tarefas de estudo no localStorage
  const handleStudyTaskToggle = (id) => {
    const updatedTasks = studyTasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setStudyTasks(updatedTasks);
    localStorage.setItem('studyTasks', JSON.stringify(updatedTasks));
  };

  const handleLinkedinPublish = () => {
    alert('Post simulado! Para implementação real, use a API UGC do LinkedIn com OAuth2.');
    setLinkedinPost('');
  };

  const handleDriveSave = () => {
    alert('Diário salvo simulado! Para implementação real, use a API multipart do Google Drive com OAuth2.');
  };

  // NOVO: Estado do Strava
  const [stravaData, setStravaData] = useState({
    activity: 'Buscando...',
    distance: '--',
    duration: '--',
    date: ''
  });

  const calendarEvents = [
    { id: 1, title: 'Reunião de Equipe', time: '09:00 - 10:00', type: 'work' },
    { id: 2, title: 'Estudo Python', time: '14:00 - 16:00', type: 'study' },
    { id: 3, title: 'Treino', time: '18:00 - 19:00', type: 'health' },
    { id: 4, title: 'Leitura', time: '21:00 - 22:00', type: 'personal' },
  ];

  const renderCrescimento = () => (
    <div className="space-y-4 pb-20">
      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">Clima {weatherData.city && `- ${weatherData.city}`}</p>
            <p className="text-3xl font-bold">{weatherLoading ? '...' : `${weatherData.temp}ºC`}</p>
            <p className="text-slate-300 capitalize">{weatherData.condition}</p>
          </div>
          <div className="text-5xl">{weatherData.icon}</div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Newspaper className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold">Notícias</h3>
        </div>
        <div className="space-y-3">
          {newsLoading ? (
            <p className="text-sm text-slate-400 text-center py-2">Buscando manchetes do dia...</p>
          ) : newsData.length > 0 ? (
            newsData.map(news => (
              <a 
                key={news.id} 
                href={news.link}
                target="_blank"
                rel="noopener noreferrer" 
                className="block bg-slate-700/50 rounded-lg p-3 hover:bg-slate-600/50 transition-colors"
              >
                <p className="text-sm font-medium line-clamp-2">{news.title}</p>
                <p className="text-xs text-slate-400 mt-1">{news.time}</p>
              </a>
            ))
          ) : (
            <p className="text-sm text-slate-400 text-center py-2">Nenhuma notícia encontrada.</p>
          )}
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <h3 className="font-semibold">Hábitos Diários</h3>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleHabitToggle}
                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                  habitCompleted ? 'bg-green-500 border-green-500' : 'border-slate-500'
                }`}
              >
                {habitCompleted && <CheckCircle className="w-5 h-5 text-white" />}
              </button>
              <div>
                <p className="font-medium">Prática de Idiomas</p>
                <p className="text-xs text-slate-400">Duolingo</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-orange-400">
              <Flame className="w-5 h-5" />
              <span className="font-bold">{streak}</span>
            </div>
          </div>
          <a
            href="gospellibrary://"
            className="mt-3 flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Abrir Biblioteca do Evangelho
          </a>
        </div>
      </div>

      <div className="bg-orange-600 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-white" />
          <h3 className="font-semibold text-white">Strava</h3>
        </div>
        <div className="bg-white/10 rounded-lg p-4">
          <p className="text-2xl font-bold text-white">{stravaData.activity}</p>
          <div className="flex gap-4 mt-2 text-white/90">
            <span>{stravaData.distance}</span>
            <span>{stravaData.duration}</span>
          </div>
          <p className="text-xs text-white/70 mt-2">{stravaData.date}</p>
        </div>
      </div>
    </div>
  );

  const renderTechCarreira = () => (
    <div className="space-y-4 pb-20">
      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Github className="w-5 h-5 text-slate-300" />
            <h3 className="font-semibold">GitHub</h3>
          </div>
          <span className="text-xs text-slate-400">Toque para ver a data</span>
        </div>
        
        {/* ATUALIZADO: Card do GitHub com tamanho corrigido */}
        <div className="bg-slate-700/50 rounded-lg p-4">
          {githubState.loading ? (
            <p className="text-sm text-slate-400 text-center py-2">Buscando repositórios...</p>
          ) : (
            // Adicionamos 'flex justify-center' para centralizar a grade
            <div className="flex justify-center py-2">
              <div className="grid grid-cols-7 gap-2">
                {githubState.cells.map((cell, index) => (
                  <div key={index} className="relative group">
                    {/* Quadradinho: Trocamos w-full por tamanhos fixos (w-8 h-8 no celular, w-6 h-6 no PC) */}
                    <div
                      className={`w-8 h-8 md:w-6 md:h-6 rounded-sm transition-all duration-300 cursor-pointer ${
                        cell.active ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-slate-600/80 hover:bg-slate-500'
                      }`}
                    />
                    {/* Tooltip do GitHub */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex group-active:flex flex-col items-center z-50">
                      <div className="bg-slate-900 text-xs text-slate-200 py-1.5 px-3 rounded-md shadow-xl whitespace-nowrap border border-slate-700">
                        <span className="font-bold text-white">{cell.count > 0 ? cell.count : 'Sem'} atividades</span> em {cell.label}
                      </div>
                      <div className="w-2 h-2 bg-slate-900 border-b border-r border-slate-700 transform rotate-45 -mt-1.5"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-slate-400 mt-4 border-t border-slate-700 pt-3 text-center">
            Mostrando os últimos 35 dias
          </p>
        </div>

      </div>

      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap className="w-5 h-5 text-purple-400" />
          <h3 className="font-semibold">Estudos</h3>
        </div>
        <div className="space-y-2">
          {studyTasks.map(task => (
            <div
              key={task.id}
              onClick={() => handleStudyTaskToggle(task.id)}
              className="bg-slate-700/50 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:bg-slate-700 transition-colors"
            >
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                task.completed ? 'bg-green-500 border-green-500' : 'border-slate-500'
              }`}>
                {task.completed && <CheckCircle className="w-4 h-4 text-white" />}
              </div>
              <p className={`text-sm ${task.completed ? 'line-through text-slate-400' : ''}`}>
                {task.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Share2 className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold">LinkedIn Share</h3>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <textarea
            value={linkedinPost}
            onChange={(e) => setLinkedinPost(e.target.value)}
            placeholder="Compartilhe seu aprendizado do dia..."
            className="w-full bg-slate-800 rounded-lg p-3 text-sm text-white placeholder-slate-400 resize-none h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleLinkedinPublish}
            className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Publicar
          </button>
        </div>
      </div>
    </div>
  );

  const renderAgenda = () => (
    <div className="space-y-4 pb-20">
      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold">Agenda de Hoje</h3>
        </div>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-600"></div>
          
          <div className="space-y-4">
            {calendarEvents.map((event, index) => (
              <div key={event.id} className="relative pl-10">
                <div className="absolute left-2.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-slate-800"></div>
                <div className="bg-slate-700/50 rounded-lg p-3">
                  <p className="font-medium">{event.title}</p>
                  <div className="flex items-center gap-1 mt-1 text-sm text-slate-400">
                    <Clock className="w-4 h-4" />
                    {event.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDiario = () => (
    <div className="space-y-4 pb-20">
      <div className="bg-slate-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-green-400" />
          <h3 className="font-semibold">Diário do Dia</h3>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <textarea
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            placeholder="Escreva suas anotações do dia..."
            className="w-full bg-slate-800 rounded-lg p-3 text-sm text-white placeholder-slate-400 resize-none h-48 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={handleDriveSave}
            className="mt-3 w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Salvar no Drive
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <div className="bg-slate-900/80 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold">Growth Dashboard</h1>
          <p className="text-xs text-slate-400">Gamificação de Produtividade</p>
        </div>
      </div>

      <div className="px-4 pt-4">
        {activeTab === 'crescimento' && renderCrescimento()}
        {activeTab === 'tech' && renderTechCarreira()}
        {activeTab === 'agenda' && renderAgenda()}
        {activeTab === 'diario' && renderDiario()}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800">
        <div className="flex justify-around py-2">
          <button
            onClick={() => setActiveTab('crescimento')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'crescimento' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <TrendingUp className="w-6 h-6" />
            <span className="text-xs">Crescimento</span>
          </button>
          <button
            onClick={() => setActiveTab('tech')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'tech' ? 'text-purple-400' : 'text-slate-400'
            }`}
          >
            <Code2 className="w-6 h-6" />
            <span className="text-xs">Tech</span>
          </button>
          <button
            onClick={() => setActiveTab('agenda')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'agenda' ? 'text-green-400' : 'text-slate-400'
            }`}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs">Agenda</span>
          </button>
          <button
            onClick={() => setActiveTab('diario')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'diario' ? 'text-orange-400' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-xs">Diário</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GrowthDashboard;