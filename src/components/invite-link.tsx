'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function InviteLink({ link }: { link: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // The link stays on the page, so the player can still copy it by hand.
    }
  }

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography>Send this link to a friend:</Typography>
      <Typography>{link}</Typography>
      <Button
        variant="outlined"
        onClick={() => {
          void copy();
        }}
      >
        Copy link
      </Button>
      <Typography>Waiting for a friend to join</Typography>
    </Stack>
  );
}
