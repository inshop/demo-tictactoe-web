'use client';

import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { LatestGamesList } from '../../components/latest-games-list';
import { PlayerStatsTable } from '../../components/player-stats-table';
import { GENERIC_ERROR } from '../error-messages';
import { useStats } from './use-stats';

function StatsBody() {
  const stats = useStats();

  if (stats.status === 'loading') {
    return <CircularProgress aria-label="Loading" />;
  }
  if (stats.status === 'error') {
    return <Alert severity="error">{GENERIC_ERROR}</Alert>;
  }
  if (stats.games.length === 0) return <Typography>No games yet</Typography>;
  return (
    <>
      <PlayerStatsTable players={stats.players} />
      <Typography variant="h2" component="h2">
        Latest games
      </Typography>
      <LatestGamesList games={stats.games} />
    </>
  );
}

export function StatsScreen() {
  return (
    <Container>
      <Typography variant="h1" component="h1">
        Stats
      </Typography>
      <Link component={NextLink} href="/">
        Home
      </Link>
      <StatsBody />
    </Container>
  );
}
