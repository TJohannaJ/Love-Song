import {
    Box,
    CardMedia,
    DialogActions,
    DialogContent,
    Divider,
    IconButton,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import React from "preact/compat";
import { DislikeButton } from "./dislikeButton";
import { LikeButton } from "./likeButton";
import { UndoButton } from "./undoButton";
import { ProfileViewType } from "./clickableProfileCard";
import { Profile } from "../../interfaces/iProfile";

interface DetailedProfileProps {
    profile: Profile;
    handleLike: (id: string) => void;
    handleDislike: (id: string) => void;
    handleUndoLike: (id: string) => void;
    handleUndoDislike: (id: string) => void;
    viewType: ProfileViewType;
    open: boolean;
    onClose?: () => void;
}

export function DetailedProfile({
                                    profile,
                                    handleLike,
                                    handleDislike,
                                    handleUndoLike,
                                    handleUndoDislike,
                                    viewType,
                                    open,
                                    onClose,
                                }: DetailedProfileProps) {
    const descriptionElementRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (open) {
            const { current: descriptionElement } = descriptionElementRef;
            if (descriptionElement !== null) {
                descriptionElement.focus();
            }
        }
    }, [open]);

    return (
        <>
            <IconButton
                aria-label="close"
                onClick={() => onClose?.()}
                sx={{
                    position: "absolute",
                    right: 12,
                    top: 12,
                    zIndex: 2,
                }}
            >
                <CloseIcon />
            </IconButton>

            <DialogContent
                dividers={false}
                sx={{
                    pt: 4,
                    px: { xs: 2.5, sm: 4 },
                    pb: 1,
                }}
            >
                <Box
                    component="div"
                    id="scroll-dialog-description"
                    ref={descriptionElementRef}
                    tabIndex={-1}
                    sx={{
                        color: "text.primary",
                        outline: "none",
                        "&::after": {
                            content: '""',
                            display: "block",
                            clear: "both",
                        },
                    }}
                >
                    <Box
                        sx={{
                            float: { xs: "none", sm: "left" },
                            width: { xs: "100%", sm: 210 },
                            mr: { xs: 0, sm: 3 },
                            mb: 2,
                        }}
                    >
                        <CardMedia
                            component="img"
                            alt={`${profile.fullName} profilképe`}
                            image={profile.picture || "/default-profile.png"}
                            sx={{
                                width: "100%",
                                aspectRatio: "3 / 4",
                                objectFit: "cover",
                                borderRadius: 3,
                            }}
                        />
                    </Box>

                    <Typography
                        id="scroll-dialog-title"
                        variant="h5"
                        component="h2"
                        sx={{
                            fontWeight: 700,
                            fontSize: { xs: "1.4rem", sm: "1.65rem" },
                            lineHeight: 1.2,
                            pr: 4,
                            mb: 0.75,
                        }}
                    >
                        {profile.fullName}, {profile.age}
                    </Typography>

                    {profile.city && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                color: "text.secondary",
                                mb: 1,
                            }}
                        >
                            <LocationOnOutlinedIcon sx={{ fontSize: 18 }} />
                            <Typography variant="body2" component="span">
                                {profile.city}
                            </Typography>
                        </Box>
                    )}

                    <Divider
                        sx={{
                            borderColor: "divider",
                            mt: 1.5,
                            mb: 2.5,
                        }}
                    />

                    <Typography
                        variant="body1"
                        sx={{
                            lineHeight: 1.55,
                            textAlign: "justify",
                            whiteSpace: "pre-line",
                        }}
                    >
                        {profile.longIntro}
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions
                sx={{
                    justifyContent: "center",
                    gap: 2,
                    pb: 3,
                    pt: 1,
                }}
            >
                {viewType === "likeHistory" ? (
                    <UndoButton profile={profile} handleUndo={handleUndoLike} />
                ) : viewType === "dislikeHistory" ? (
                    <UndoButton profile={profile} handleUndo={handleUndoDislike} />
                ) : (
                    <>
                        <DislikeButton profile={profile} handleDislike={handleDislike} />
                        <LikeButton profile={profile} handleLike={handleLike} />
                    </>
                )}
            </DialogActions>
        </>
    );
}