"use client";
import React, { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { 
  FolderOpen, ChevronRight, FileText, Activity, Eye, 
  Edit3, Stethoscope, Search, LayoutGrid, X, Menu, Minimize2, Maximize2
} from 'lucide-react';

interface Item { id: string; title: string; type: 'note' | 'exam' | 'atlas'; content: string; folder_id: string | null; updated_at: string; }
interface Folder { id: string; name: string; parent_id: string | null; }

export default function CortexClient() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{id: string, name: string}[]>([]);
  
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true); // Başlangıçta açık olsun mu?
  const [isFocusMode, setIsFocusMode] = useState(false); // Tam ekran okuma
  
  const supabase = createClient();
  const router = useRouter();

  // --- DATA FETCHING (AYNI) ---
  const fetchContent = async (folderId: string | null) => {
    let fQ = supabase.from('folders').select('*').order('name');
    fQ = folderId ? fQ.eq('parent_id', folderId) : fQ.is('parent_id', null);
    const { data: fD } = await fQ; if (fD) setFolders(fD);

    let nQ = supabase.from('notes').select('*').order('updated_at', { ascending: false });
    nQ = folderId ? nQ.eq('folder_id', folderId) : nQ.is('folder_id', null);
    const { data: nD } = await nQ;
    
    if (nD) {
      const typedItems = nD.map((n: any) => ({
        ...n,
        type: n.content.includes('class="atlas-canvas"') ? 'atlas' : 
              n.content.includes('class="question-block"') ? 'exam' : 'note'
      }));
      setItems(typedItems);
    }
  };
  useEffect(() => { fetchContent(null); }, []);

  // --- ACTIONS ---
  const enterFolder = (f: Folder) => { setCurrentFolderId(f.id); setBreadcrumbs([...breadcrumbs, { id: f.id, name: f.name }]); fetchContent(f.id); setSelectedItem(null); };
  const goUp = () => { const newBreadcrumbs = [...breadcrumbs]; newBreadcrumbs.pop(); setBreadcrumbs(newBreadcrumbs); const parent = newBreadcrumbs.length > 0 ? newBreadcrumbs[newBreadcrumbs.length - 1].id : null; setCurrentFolderId(parent); fetchContent(parent); };
  const handleEdit = () => { if (!selectedItem) return; if (selectedItem.type === 'atlas') router.push(`/observatory?id=${selectedItem.id}`); else if (selectedItem.type === 'exam') router.push(`/trials?id=${selectedItem.id}`); else router.push(`/scriptorium?id=${selectedItem.id}`); };
  const handleSimulateCase = () => { if (!selectedItem) return; localStorage.setItem('oracle_context', selectedItem.content); router.push('/oracle'); };

  return (
    <div className="flex h-screen bg-background text-white overflow-hidden relative">
      
      {/* 1. LIBRARY DRAWER (Scriptorium Tarzı - Toggle) */}
      <div className={`
          fixed inset-y-0 left-0 z-50 w-80 bg-paper border-r border-gold/10 
          transition-transform duration-300 ease-in-out flex flex-col shadow-2xl
          ${isLibraryOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Drawer Header */}
        <div className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 shrink-0">
          <span className="text-gold font-bold uppercase tracking-widest text-xs flex items-center gap-2">
            <LayoutGrid size={16} /> Cortex Library
          </span>
          <button onClick={() => setIsLibraryOpen(false)} className="hover:bg-white/10 p-1 rounded-full"><X size={18}/></button>
        </div>
        
        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
           {/* Breadcrumb */}
           <div className="flex items-center gap-1 text-[10px] text-med-muted mb-4 pb-2 border-b border-white/5 flex-wrap">
             <span onClick={() => { setCurrentFolderId(null); setBreadcrumbs([]); fetchContent(null); }} className="cursor-pointer hover:text-white">Home</span>
             {breadcrumbs.map(b => <React.Fragment key={b.id}><ChevronRight size={10} /><span className="text-white">{b.name}</span></React.Fragment>)}
          </div>
          {currentFolderId && <button onClick={goUp} className="w-full text-left text-xs text-med-muted mb-4 hover:text-white">.. / Geri</button>}

          <div className="space-y-1 mb-4">
            {folders.map(f => (
              <div key={f.id} onClick={() => enterFolder(f)} className="flex items-center gap-2 p-3 rounded-sm hover:bg-white/5 cursor-pointer text-gold text-xs font-bold border border-transparent hover:border-gold/20 transition-all">
                <FolderOpen size={14} /> {f.name}
              </div>
            ))}
          </div>
          <div className="space-y-1">
            {items.map(i => (
              <div key={i.id} onClick={() => { setSelectedItem(i); if(window.innerWidth < 1024) setIsLibraryOpen(false); }} className={`flex items-center gap-2 p-3 rounded-sm cursor-pointer text-xs transition-all border border-transparent ${selectedItem?.id === i.id ? 'bg-gold text-black font-bold shadow-lg' : 'text-med-text hover:bg-white/5 hover:text-white'}`}>
                {i.type === 'atlas' ? <Eye size={14}/> : i.type === 'exam' ? <Activity size={14}/> : <FileText size={14}/>}
                <span className="truncate">{i.title || "Untitled"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay for Mobile */}
      {isLibraryOpen && <div onClick={() => setIsLibraryOpen(false)} className="fixed inset-0 bg-black/60 z-40 lg:hidden" />}

      {/* 2. MAIN VIEWER */}
      <div className={`flex-1 flex flex-col min-w-0 bg-[#0a0a0a] relative h-full transition-all duration-300 ${isLibraryOpen ? 'lg:pl-80' : 'pl-0'}`}>
        {selectedItem ? (
          <>
            {/* NAVBAR (Sticky) */}
            <div className={`h-14 border-b border-white/10 flex items-center justify-between px-4 lg:px-8 bg-paper/95 backdrop-blur shrink-0 sticky top-0 z-30 transition-all ${isFocusMode ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}>
               <div className="flex items-center gap-3">
                 {/* Toggle Button */}
                 {!isLibraryOpen && (
                    <button onClick={() => setIsLibraryOpen(true)} className="text-gold hover:text-white flex items-center gap-2 text-xs font-bold uppercase border border-gold/30 px-3 py-1 rounded-sm bg-gold/10">
                        <Menu size={14}/> Library
                    </button>
                 )}
                 
                 <h2 className="text-sm font-bold text-white truncate max-w-[200px] lg:max-w-md flex items-center gap-2">
                   {selectedItem.type === 'atlas' ? <Eye size={14} className="text-purple-400 shrink-0"/> : <FileText size={14} className="text-med-muted shrink-0"/>}
                   <span className="truncate">{selectedItem.title}</span>
                 </h2>
               </div>
               
               <div className="flex items-center gap-2 lg:gap-3">
                 <button onClick={handleEdit} className="hidden lg:flex items-center gap-2 text-[10px] uppercase font-bold text-med-muted hover:text-white px-3 py-1 border border-white/10 rounded-sm hover:bg-white/5 transition-colors"><Edit3 size={12} /> Edit</button>
                 <button onClick={handleSimulateCase} className="flex items-center gap-2 text-[10px] uppercase font-bold text-blue-400 hover:text-blue-200 px-3 py-1 border border-blue-500/30 rounded-sm bg-blue-500/10 hover:bg-blue-500/20 shadow-glow animate-pulse-slow"><Stethoscope size={12} /> Case</button>
                 <div className="w-[1px] h-4 bg-white/10 mx-1 lg:mx-2"></div>
                 <button onClick={() => setIsFocusMode(!isFocusMode)} className="text-gold hover:text-white" title="Focus Mode">{isFocusMode ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
               </div>
            </div>

            {/* CANVAS */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-12 flex justify-center bg-dots-pattern">
               <div 
                 className={`w-full max-w-[210mm] min-h-[297mm] shadow-2xl p-6 lg:p-[20mm] mb-20 transition-all duration-500 ${
                   selectedItem.type === 'atlas' ? 'bg-[#111] text-gray-300 border border-purple-500/20' : 'bg-white text-black border-none'
                 }`}
                 dangerouslySetInnerHTML={{ __html: selectedItem.content }}
                 style={{ fontFamily: 'Arial, sans-serif', fontSize: selectedItem.type === 'atlas' ? '14px' : '13pt', lineHeight: '1.6' }}
               />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-white/20 select-none p-4 h-screen">
             {!isLibraryOpen && <button onClick={() => setIsLibraryOpen(true)} className="mb-4 p-4 bg-white/5 rounded-full hover:bg-gold/20 transition-all text-gold"><Menu size={32}/></button>}
             <Search size={64} className="mb-4 opacity-30"/>
             <p className="text-xs uppercase tracking-[0.2em] font-bold text-med-muted">Dosya Seçiniz</p>
          </div>
        )}
      </div>
    </div>
  );
}