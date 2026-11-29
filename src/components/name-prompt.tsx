'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState, type SubmitEvent } from 'react';

const MAX_NAME_LENGTH = 20;
const HINT = `Use 1 to ${String(MAX_NAME_LENGTH)} characters`;

export function NamePrompt({
  onSubmit,
  error,
}: {
  onSubmit: (name: string) => Promise<void>;
  error?: string;
}) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const trimmed = name.trim();
  const valid = trimmed.length >= 1 && trimmed.length <= MAX_NAME_LENGTH;

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <TextField
          label="Your name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
          error={error !== undefined || trimmed.length > MAX_NAME_LENGTH}
          helperText={error ?? HINT}
          disabled={submitting}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={!valid || submitting}
        >
          Continue
        </Button>
      </Stack>
    </form>
  );
}
