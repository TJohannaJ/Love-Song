import React from 'react';
import { Box } from '@mui/material';

export function GradientIcon({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FF007A 0%, #FF5E00 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        '& .MuiSvgIcon-root': {
          fontSize: 30,
          fill: 'currentColor',
          color: '#FF007A', 
        },
        '& svg path': {
          fill: 'currentColor !important',
        },
      }}
    >
      {children}
    </Box>
  );
}