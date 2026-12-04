import {
    Box, TextField, Button, Typography, Paper, Container,
    CircularProgress, MenuItem, Snackbar, Alert, Divider
} from "@mui/material";
import { useProfile } from "../../hooks/useProfile";
import { ProfilePicture } from "./profilePicture";
import { SpotifyButton } from "../../components/common/spotifyButton";
import { useEffect, useState } from "react";
import { useSpotifyLink } from "../../hooks/useSpotify";
import { AiBioDialog } from "./AiBioDialog";

export function ProfilePage() {
    const { profile, loading, handleChange, handlePictureChange, updateProfile } = useProfile();
    const { handleLink, isRedirecting } = useSpotifyLink();
    const [openPopup, setOpenPopup] = useState(false);
    const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);

    const [aiDialogOpen, setAiDialogOpen] = useState(false);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data === 'spotify-success') {
                alert("Successfully linked Spotify account!");
            } else if (event.data === 'spotify-error') {
                alert("Failed to link Spotify account!");
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const handleClose = () => setOpenPopup(false);

    const handleAiSuccess = (shortIntro: string, longIntro: string) => {
        handleChange({
            target: { name: 'shortIntro', value: shortIntro },
            currentTarget: { name: 'shortIntro', value: shortIntro }
        } as any);

        handleChange({
            target: { name: 'longIntro', value: longIntro },
            currentTarget: { name: 'longIntro', value: longIntro }
        } as any);

        setStatus({ type: "success", msg: "AI bios generated successfully!" });
        setOpenPopup(true);
    };

    const handleAiError = (msg: string) => {
        setStatus({ type: "error", msg });
        setOpenPopup(true);
    };

    if (loading) return <CircularProgress />;

    return (
        <Container maxWidth="md">
            <Snackbar
                open={openPopup}
                autoHideDuration={6000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleClose} severity={status?.type} sx={{ width: '100%' }}>
                    {status?.msg}
                </Alert>
            </Snackbar>

            <AiBioDialog
                open={aiDialogOpen}
                onClose={() => setAiDialogOpen(false)}
                onSuccess={handleAiSuccess}
                onError={handleAiError}
            />

            <Paper elevation={3} sx={{ p: { xs: 2.5, sm: 4 }, mt: 4, borderRadius: 3 }}>
                <Box display={"flex"} justifyContent={"space-between"} flexDirection={"row"} paddingBottom={ 2.5 } alignItems={"center"}>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                        Edit profile
                    </Typography>

                    <Button
                        type="submit"
                        size="large"
                        sx={{
                            px: 5,
                            py: 1.2,
                            borderRadius: '25px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                            background: 'linear-gradient(135deg, #FF007A 0%, #FF5E00 100%)',
                            boxShadow: '0 4px 14px rgba(255, 0, 122, 0.4)',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #E0006C 0%, #E05300 100%)',
                                boxShadow: '0 6px 18px rgba(255, 0, 122, 0.55)',
                                transform: 'translateY(-1px)',
                            }
                        }}
                    >
                        Save
                    </Button>
                    
                </Box>
                

                <Divider sx={{ mb: 3 }} />

                <Box
                    component="form"
                    onSubmit={(e) => {
                        e.preventDefault();
                        updateProfile();
                    }}
                    sx={{ display: "flex", flexDirection: "column", gap: 3 }}
                >                    

                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: { xs: "column", md: "row" },
                            alignItems: { xs: "center", md: "flex-start" },
                            gap: 3,                            
                        }}
                        
                    >
                        <Box
                            sx={{
                                width: { xs: "100%", sm: 250 },
                                flexShrink: 0,
                                "& img": {
                                    width: "100%",
                                    aspectRatio: "4 / 5",
                                    objectFit: "cover",
                                    borderRadius: 3,
                                },
                            }}
                            
                        >
                            <ProfilePicture
                                picture={profile?.picture}
                                onPictureChange={handlePictureChange}                                
                            />
                        </Box>

                        <Box
                            sx={{
                                flex: 1,
                                width: "100%",
                                display: "flex",
                                flexDirection: "column",
                                gap: 2.5,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    flexDirection: { xs: "column", md: "row" },
                                    gap: 2.5,
                                }}
                            >
                                <TextField
                                    fullWidth
                                    label="Full Name"
                                    name="fullName"
                                    value={profile?.fullName || ''}
                                    onChange={handleChange}
                                    sx={{ flex: { md: 1.5 } }}
                                />

                                <TextField
                                    fullWidth
                                    select
                                    label="Gender"
                                    name="gender"
                                    value={profile?.gender || ''}
                                    onChange={handleChange}
                                    sx={{ flex: { md: 1 } }}
                                >
                                    <MenuItem value="male">Male</MenuItem>
                                    <MenuItem value="female">Female</MenuItem>
                                    <MenuItem value="other">Other</MenuItem>
                                </TextField>
                            </Box>

                            <TextField
                                fullWidth
                                label="City"
                                name="city"
                                value={profile?.city || ''}
                                onChange={handleChange}
                            />

                            <TextField
                                fullWidth
                                multiline
                                rows ={9}
                                label="Detailed Introduction"
                                name="longIntro"
                                value={profile?.longIntro || ''}
                                onChange={handleChange}
                            />
                        </Box>                        
                        
                    </Box>

                    <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Short Introduction"
                        name="shortIntro"
                        value={profile?.shortIntro || ''}
                        onChange={handleChange}
                    />
                    <Box width="100%" display={"flex"} flexDirection={"row"} gap={2} justifyContent={"space-around"}>
                        <SpotifyButton onClick={handleLink} loading={isRedirecting}  />
                        <Button
                            variant="contained"
                            onClick={() => setAiDialogOpen(true)}
                            sx={{
                                px: 3,
                                py: 1,
                                borderRadius: '25px',
                                fontWeight: 'bold',
                                color: '#ffffff',
                                background: 'linear-gradient(135deg, #FF007A 0%, #FF5E00 100%)',
                                boxShadow: '0 4px 14px rgba(255, 0, 122, 0.4)',
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #E0006C 0%, #E05300 100%)',
                                    boxShadow: '0 6px 18px rgba(255, 0, 122, 0.55)',
                                    transform: 'translateY(-1px)',
                                }
                            }}
                        >
                            ✨ Generate Bio with AI
                        </Button>
                    </Box>

                </Box>
            </Paper>
        </Container>
    );
}