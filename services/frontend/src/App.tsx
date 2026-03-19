import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── 상품 데이터 ────────────────────────────────────────
const products = [
  { id: 1, name: '미니멀 트렌치코트', price: '₩249,000', image: '/images/item_1.png', category: 'tops' },
  { id: 2, name: '프리미엄 레더 부츠', price: '₩189,000', image: '/images/item_2.png', category: 'tops' },
  { id: 3, name: '네이비 오버사이즈 후디', price: '₩79,000', image: '/images/item_3.png', category: 'tops' },
  { id: 4, name: '클래식 옥스포드 셔츠', price: '₩69,000', image: '/images/item_4.png', category: 'tops' },
  { id: 5, name: '블랙 슬림핏 데님', price: '₩99,000', image: '/images/item_5.png', category: 'bottoms' },
  { id: 6, name: '베이지 케이블 니트', price: '₩119,000', image: '/images/item_6.png', category: 'tops' },
  { id: 7, name: '그레이 더블코트', price: '₩389,000', image: '/images/item_7.png', category: 'tops' },
  { id: 8, name: '스트라이프 마린 티셔츠', price: '₩49,000', image: '/images/item_8.png', category: 'tops' },
]

// ── 슬롯 타입 ──────────────────────────────────────────
type SlotKey = 'top' | 'bottom' | 'outer' | 'shoes'
interface GarmentSlot {
  label: string
  category: string     // Fashn.ai 카테고리
  image: string | null // 선택된 이미지 (URL 또는 data‑uri)
  file: File | null    // 업로드된 원본 파일 (API 전송용)
}

const defaultSlots: Record<SlotKey, GarmentSlot> = {
  top:    { label: '상의 (Top)',       category: 'tops',       image: null, file: null },
  bottom: { label: '하의 (Bottom)',    category: 'bottoms',    image: null, file: null },
  outer:  { label: '아우터 (Outer)',   category: 'tops',       image: null, file: null },
  shoes:  { label: '신발 (Shoes)',     category: 'one-pieces', image: null, file: null },
}

function App() {
  const [view, setView] = useState<'home' | 'ai-fitting'>('home')

  // 사용자 전신 사진
  const [userImage, setUserImage] = useState<string | null>(null)
  const [userFile, setUserFile] = useState<File | null>(null)
  const userInputRef = useRef<HTMLInputElement>(null)

  // 의류 슬롯
  const [slots, setSlots] = useState<Record<SlotKey, GarmentSlot>>({ ...defaultSlots })
  const [activeSlot, setActiveSlot] = useState<SlotKey>('top')
  const garmentInputRef = useRef<HTMLInputElement>(null)

  // 결과
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // ── 핸들러 ───────────────────────────────────────────
  const handleUserUpload = () => userInputRef.current?.click()
  const onUserFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUserFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => { setUserImage(ev.target?.result as string); setResultImage(null) }
    reader.readAsDataURL(file)
  }

  const openGarmentPicker = (slot: SlotKey) => {
    setActiveSlot(slot)
    garmentInputRef.current?.click()
  }
  const onGarmentFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setSlots(prev => ({
        ...prev,
        [activeSlot]: { ...prev[activeSlot], image: ev.target?.result as string, file },
      }))
    }
    reader.readAsDataURL(file)
    e.target.value = ''   // 같은 파일 다시 선택 허용
  }

  // 웹 상품 선택 시 해당 카테고리 슬롯에 자동 배치
  const selectProduct = (product: typeof products[0]) => {
    const slot: SlotKey = product.category === 'bottoms' ? 'bottom' : 'top'
    // 상품 이미지를 fetch 해서 File 로 변환
    fetch(product.image)
      .then(r => r.blob())
      .then(blob => {
        const file = new File([blob], 'garment.png', { type: blob.type })
        setSlots(prev => ({
          ...prev,
          [slot]: { ...prev[slot], image: product.image, file },
        }))
      })
    setView('ai-fitting')
  }

  const clearSlot = (slot: SlotKey) => {
    setSlots(prev => ({
      ...prev,
      [slot]: { ...prev[slot], image: null, file: null },
    }))
  }

  // 채워진 슬롯을 순서대로 피팅 (상의→하의→아우터→신발)
  const handleTryOn = async () => {
    if (!userFile) return
    const filledKeys = (['top', 'bottom', 'outer', 'shoes'] as SlotKey[]).filter(k => slots[k].file)
    if (filledKeys.length === 0) { alert('옷을 하나 이상 선택해주세요.'); return }

    setIsProcessing(true)
    setResultImage(null)

    try {
      // 첫 번째 피팅에 사용할 사용자 이미지 (File)
      let currentPersonFile: File | Blob = userFile

      for (let i = 0; i < filledKeys.length; i++) {
        const key = filledKeys[i]
        console.log(`[${i + 1}/${filledKeys.length}] Fitting: ${slots[key].label}`)

        const formData = new FormData()
        formData.append('userImage', currentPersonFile, 'person.jpg')
        formData.append('garmentImage', slots[key].file!, 'garment.png')
        formData.append('garmentType', slots[key].category)

        const response = await fetch('http://127.0.0.1:3001/virtual-tryon', { method: 'POST', body: formData })
        const result = await response.json()

        if (!result.success) {
          alert(`${slots[key].label} 피팅 중 오류가 발생했습니다.`)
          break
        }

        const resultUrl = result.data.resultImageUrl

        // 중간 결과를 실시간으로 보여주기
        setResultImage(resultUrl)

        // 다음 피팅이 있으면, 이 결과 이미지를 새로운 사용자 이미지로 사용
        if (i < filledKeys.length - 1) {
          const imgResp = await fetch(resultUrl)
          currentPersonFile = await imgResp.blob()
        }
      }
    } catch {
      alert('서버에 연결할 수 없습니다. 백엔드와 AI 서비스가 실행 중인지 확인해주세요.')
    } finally {
      setIsProcessing(false)
    }
  }

  // ── 공통 UI 컴포넌트 ─────────────────────────────────
  const SlotCard = ({ slotKey }: { slotKey: SlotKey }) => {
    const s = slots[slotKey]
    return (
      <div className="relative group">
        <p className="text-[10px] font-bold uppercase text-gray-400 mb-1.5 tracking-wider">{s.label}</p>
        <div
          onClick={() => openGarmentPicker(slotKey)}
          className="aspect-square rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center cursor-pointer hover:border-black hover:bg-white transition-all overflow-hidden"
        >
          {s.image ? (
            <img src={s.image} className="w-full h-full object-contain p-2" />
          ) : (
            <div className="text-center">
              <span className="text-2xl text-gray-300 block">＋</span>
              <span className="text-[9px] text-gray-400 font-semibold">이미지 추가</span>
            </div>
          )}
        </div>
        {s.image && (
          <button
            onClick={(e) => { e.stopPropagation(); clearSlot(slotKey) }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >✕</button>
        )}
      </div>
    )
  }

  // ── 렌더 ─────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold tracking-tighter uppercase italic cursor-pointer" onClick={() => setView('home')}>
          FittingMate
        </div>
        <div className="hidden md:flex space-x-8 text-sm font-medium uppercase tracking-widest">
          <a href="#" className="hover:text-gray-500 transition-colors">Men</a>
          <a href="#" className="hover:text-gray-500 transition-colors">Women</a>
          <a href="#" className="hover:text-gray-500 transition-colors">Experts</a>
          <button onClick={() => setView('ai-fitting')} className={`hover:text-gray-500 transition-colors ${view === 'ai-fitting' ? 'border-b-2 border-black' : ''}`}>
            AI Fitting
          </button>
        </div>
        <div className="flex space-x-6 text-sm font-medium">
          <button className="uppercase hover:underline">Search</button>
          <button className="uppercase hover:underline">Cart (0)</button>
        </div>
      </nav>

      {/* Hidden file inputs */}
      <input type="file" ref={userInputRef} onChange={onUserFile} className="hidden" accept="image/*" />
      <input type="file" ref={garmentInputRef} onChange={onGarmentFile} className="hidden" accept="image/*" />

      <AnimatePresence mode="wait">
        {view === 'home' ? (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Hero */}
            <section className="relative h-[80vh] overflow-hidden">
              <img src="/images/hero.png" alt="Hero" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/10 flex flex-col justify-end p-12 text-white">
                <h2 className="text-6xl font-black mb-4 tracking-tighter uppercase">Evolution of Style</h2>
                <p className="max-w-md text-lg font-light mb-8 opacity-90 leading-relaxed">
                  AI 가상 피팅과 전문가의 큐레이션으로 완성되는 당신만의 맞춤형 스타일링을 경험해보세요.
                </p>
                <button onClick={() => setView('ai-fitting')} className="bg-white text-black px-10 py-4 uppercase font-bold tracking-widest hover:bg-black hover:text-white transition-all w-fit">
                  Experience AI Fitting
                </button>
              </div>
            </section>

            {/* Product Grid */}
            <section className="px-6 py-20 bg-gray-50">
              <div className="flex justify-between items-end mb-12 border-b border-gray-200 pb-4">
                <h3 className="text-3xl font-bold tracking-tight uppercase">New Arrivals</h3>
                <a href="#" className="text-sm font-semibold underline underline-offset-4 hover:opacity-50 transition-opacity">Show All</a>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {products.map((product) => (
                  <div key={product.id} className="group cursor-pointer p-2 rounded-lg transition-all hover:bg-gray-100" onClick={() => selectProduct(product)}>
                    <div className="aspect-[3/4] overflow-hidden bg-gray-200 mb-4 rounded-sm">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                    </div>
                    <h4 className="text-sm font-medium mb-1 text-gray-900">{product.name}</h4>
                    <p className="text-sm font-bold">{product.price}</p>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          /* ─── AI Fitting 화면 ─────────────────────────── */
          <motion.div key="ai-fitting" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-7xl mx-auto px-6 py-10">
            {/* 타이틀 */}
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter">AI Virtual Try-On</h2>
              <p className="text-gray-400 text-xs uppercase tracking-widest mt-2 font-semibold">사진을 업로드하고, 옷을 선택하세요</p>
            </div>

            {/* 3‑Column 레이아웃: 사용자 | 슬롯 | 결과 */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px_1fr] gap-8 items-start">

              {/* ── 왼쪽: 사용자 전신 사진 ── */}
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-wider">Step 1 · 전신 사진</p>
                <div
                  onClick={handleUserUpload}
                  className="aspect-[3/4] w-full rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:border-black hover:bg-white transition-all overflow-hidden"
                >
                  {userImage ? (
                    <img src={userImage} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center space-y-3">
                      <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-2xl text-gray-400">＋</div>
                      <p className="text-xs font-bold uppercase text-gray-400">전신 사진 업로드</p>
                      <p className="text-[10px] text-gray-300">클릭하여 이미지 선택</p>
                    </div>
                  )}
                </div>
              </div>

              {/* ── 가운데: 의류 슬롯 + 버튼 ── */}
              <div className="flex flex-col gap-6">
                <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Step 2 · 의류 선택</p>

                <div className="grid grid-cols-2 gap-3">
                  <SlotCard slotKey="top" />
                  <SlotCard slotKey="bottom" />
                  <SlotCard slotKey="outer" />
                  <SlotCard slotKey="shoes" />
                </div>

                <p className="text-[9px] text-gray-300 text-center leading-relaxed">
                  홈 화면에서 상품을 선택하거나<br/>＋을 눌러 직접 이미지를 업로드하세요
                </p>

                <button
                  onClick={handleTryOn}
                  disabled={!userFile || isProcessing || !(Object.values(slots).some(s => s.file))}
                  className={`w-full py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    !userFile || isProcessing || !(Object.values(slots).some(s => s.file))
                      ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                      : 'bg-black text-white hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      AI가 피팅 중…
                    </span>
                  ) : 'Try On Now'}
                </button>
              </div>

              {/* ── 오른쪽: 피팅 결과 ── */}
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-400 mb-2 tracking-wider">Result · 피팅 결과</p>
                <div className="aspect-[3/4] w-full rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden relative">
                  {isProcessing ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                      <div className="w-14 h-14 border-[3px] border-black border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-bold uppercase animate-pulse text-gray-500">AI가 옷을 입히고 있어요…</p>
                      <p className="text-[10px] text-gray-300">약 15-30초 소요</p>
                    </div>
                  ) : resultImage ? (
                    <div className="relative w-full h-full">
                      <img src={resultImage} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 bg-black text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        AI Result
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-3">
                      <svg className="w-10 h-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                      </svg>
                      <p className="text-xs font-bold uppercase">피팅 결과 대기</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-black text-white px-12 py-20 mt-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div>
            <h5 className="text-lg font-bold mb-6 italic tracking-tighter">FittingMate</h5>
            <p className="text-gray-400 text-sm leading-relaxed">
              AI 기술과 패션 전문가가 만나 새로운 쇼핑 경험을 선사합니다.
            </p>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Service</h5>
            <ul className="space-y-4 text-sm font-medium">
              <li><button onClick={() => setView('ai-fitting')} className="hover:text-gray-400 text-left">AI Virtual Try‑on</button></li>
              <li><a href="#" className="hover:text-gray-400">Expert Matching</a></li>
              <li><a href="#" className="hover:text-gray-400">Style Consulting</a></li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Support</h5>
            <ul className="space-y-4 text-sm font-medium">
              <li><a href="#" className="hover:text-gray-400">CS Center</a></li>
              <li><a href="#" className="hover:text-gray-400">Shipping Info</a></li>
              <li><a href="#" className="hover:text-gray-400">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">Newsletter</h5>
            <div className="flex gap-2">
              <input type="text" placeholder="Email Address" className="bg-transparent border-b border-white/30 py-2 focus:outline-none focus:border-white transition-colors w-full text-sm" />
              <button className="uppercase font-bold text-xs">Join</button>
            </div>
          </div>
        </div>
        <div className="text-xs text-gray-600 flex justify-between items-center border-t border-white/10 pt-10">
          <p>© 2026 FittingMate Team. All Rights Reserved.</p>
          <div className="flex space-x-6">
            <a href="#">Instagram</a>
            <a href="#">Twitter</a>
            <a href="#">Youtube</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
