'use client'

import TokenBank from '@/components/TokenBank/TokenBank';
import NoblePatrons from '@/components/NoblePatrons/NoblePatrons'
import DevelopmentCards from '@/components/DevelopmentCards/DevelopmentCards'
import Opponent from '@/components/Opponent/Opponent'
import ButtonBox from '@/components/ButtonBox/ButtonBox'
import TableActive from '@/components/TableActive/TableActive'
import YourMerchant from '@/components/YourMerchant/YourMerchant'
import GemColection from '@/components/YourGemColection/YourGemCollection'
import YourBonuses from '@/components/YourBonuses/YourBonuses'
import YourReservedCards from '@/components/YourReservedCards/YourReservedCards'
import ReturnTokens from '@/components/ReturnTokens/ReturnTokens'
import Modal from '@/components/Modal/Modal'; 
import Winner from '@/components/Winner/Winner'
import { useModalStore } from '@/stores/modalStore';
import { useGamesStore } from '@/stores/gameStore';
import { useComputerStore } from '@/stores/computerStore';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAvailableActions } from '@/utils/computerTurn';
import type { Action } from '@/types/action';
import { useComputerTurn } from '@/hooks/useComputerTurn'


export default function GameTable() {
  const setIsModalOpened = useModalStore((state) => state.setIsModalOpened);
  const { isComputer, computerPlayerId} = useComputerStore();
  const setComputerPlayerId = useComputerStore((state) => state.setComputerPlayerId);
  const game = useGamesStore((state) => state.game);
  const [hydrated, setHydrated] = useState(false);
  const router = useRouter();
  const [action, setAction] = useState<Action>({})


  const player = game?.players.find((player) => player.id === game.currentPlayerId);
  
   useEffect(() => {
    
    console.log("Round: ", game?.finalRound);

    console.log("Winner: ", game?.winner);
  }, [game]);
  
  useEffect(() => {
    const hydrate = async () => {
      await useGamesStore.persist.rehydrate();
      setHydrated(true);
    };

    hydrate();
  }, []);

  useEffect(() => {
    if (hydrated && game?.players.length !== 2) {
        router.replace('/');
    }
  }, [hydrated, game, router]);

  useEffect(() => {
    if (isComputer && game && player) {
      const computer = game?.players.find((player) => player.name === 'Computer');
      if (computer) {
        setComputerPlayerId(computer.id);
      }
    }
  }, [isComputer, game, setComputerPlayerId, computerPlayerId]);

  if (!hydrated || game?.players.length !== 2) {
    return null;
  }


  return (
    <main>
    <div className="container">
      <TokenBank action={action}/>
      <div className='cardsWrapper'>
        <NoblePatrons/>
        <DevelopmentCards />
      </div>
      <div className='columnWrapper'>
        <Opponent />
        < ButtonBox action = {action}/>
        <TableActive />
      </div>
    </div>
    <div className="footer">
      <div className='container'>
        <YourMerchant /> 
        <GemColection />
        <YourBonuses />
        <YourReservedCards />
      </div>
    </div>
    {((player?.totalTokens ?? 0) > 10) && <Modal onClose={()=> setIsModalOpened(false)}><ReturnTokens action={action}/></Modal>}
    {game?.finalRound && game?.winner && <Modal onClose={()=> setIsModalOpened(false)}><Winner winner={game.winner} points={game.winner.points}/></Modal>}
    </main>
  );
}
