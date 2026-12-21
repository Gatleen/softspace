import { Box, Text, Image } from "@chakra-ui/react";
import companionData from "../data/companions.json";

interface Character {
  name: string;
  nickname: string;
  role: string;
  likes: string[];
  dislikes: string[];
  favouriteQuote: string;
  personality: string;
  specialSkill: string;
  accentColor: string;
  animal: string;
  image: string;
  voiceLine: string;
}

// Same pastel gradient cycle used for the companion picker cards in Companions.tsx —
// kept as a local copy here to avoid a circular import between the two files.
const ACCENT_GRADIENTS = [
  "linear-gradient(150deg,var(--ss-paper-2) 0%,var(--ss-pink-50) 45%,var(--ss-lavender) 100%)",
  "linear-gradient(150deg,#FFFDF6 0%,var(--ss-blue-50) 45%,var(--ss-line) 100%)",
  "linear-gradient(150deg,var(--ss-lavender-50) 0%,var(--ss-lavender) 45%,var(--ss-blue) 100%)",
  "linear-gradient(150deg,#FFF9F0 0%,#FBE7CF 45%,var(--ss-line) 100%)",
  "linear-gradient(150deg,#F4FBFF 0%,var(--ss-blue) 45%,var(--ss-lavender) 100%)",
  "linear-gradient(150deg,#FFFFFF 0%,#F6E4EF 45%,var(--ss-blue-50) 100%)",
];

const WAVEFORM_COLORS = ["var(--ss-pink-deep)", "var(--ss-lavender)", "var(--ss-blue)", "var(--ss-pink-deep)", "var(--ss-lavender)"];
const WAVEFORM_HEIGHTS = [8, 14, 10, 16, 7];

const CharacterProfile = ({ char }: { char: Character }) => {
  const playVoice = () => {
    const audio = new Audio(char.voiceLine);
    audio.play().catch((err) => console.error("Audio play failed:", err));
  };

  const index = companionData.characters.findIndex((c) => c.name === char.name);
  const accentGradient = ACCENT_GRADIENTS[(index >= 0 ? index : 0) % ACCENT_GRADIENTS.length];

  return (
    <Box
      w="full"
      bg="var(--ss-paper)"
      border="2.5px solid var(--ss-line)"
      borderRadius="26px"
      boxShadow="var(--ss-shadow)"
      overflow="hidden"
    >
      {/* Washi tape strip */}
      <Box
        h="14px"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg,var(--ss-pink) 0 18px,var(--ss-yellow-50) 18px 36px)",
        }}
      />

      <Box
        display="flex"
        flexDirection={{ base: "column", lg: "row" }}
        gap="24px"
        p={{ base: "18px 16px 20px", lg: "26px 30px 30px" }}
        alignItems="flex-start"
      >
        {/* Left: portrait + voice line */}
        <Box
          w={{ base: "100%", lg: "180px" }}
          maxW={{ base: "220px", lg: "180px" }}
          mx={{ base: "auto", lg: "0" }}
          flexShrink={0}
          p="16px"
          borderRadius="22px"
          background={accentGradient}
          border="2px solid var(--ss-line-ink)"
          boxShadow="0 6px 0 rgba(110,80,57,.12)"
          textAlign="center"
        >
          <Image src={char.image} alt={char.name} w="full" objectFit="contain" imageRendering="pixelated" />

          <Box
            as="button"
            onClick={playVoice}
            display="flex"
            alignItems="center"
            gap="8px"
            mt="10px"
            p="7px 10px"
            w="full"
            borderRadius="14px"
            background="rgba(255,255,255,.85)"
            boxShadow="0 3px 0 rgba(110,80,57,.10)"
            cursor="pointer"
          >
            <Box
              w="26px"
              h="26px"
              flexShrink={0}
              borderRadius="999px"
              background="var(--ss-pink)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="var(--ss-ink)"
              fontSize="11px"
              lineHeight="1"
            >
              ▶
            </Box>
            <Box textAlign="left" flex="1" minW={0}>
              <Text fontSize="8.5px" fontWeight="800" color="var(--ss-pink-ink)" letterSpacing=".5px">
                VOICE LINE
              </Text>
              <Box display="flex" alignItems="flex-end" gap="2px" h="14px" mt="2px">
                {WAVEFORM_HEIGHTS.map((h, i) => (
                  <Box
                    key={i}
                    w="3px"
                    h={`${h}px`}
                    borderRadius="2px"
                    background={WAVEFORM_COLORS[i % WAVEFORM_COLORS.length]}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Right: info */}
        <Box flex="1" minW={0}>
          <Text fontFamily="var(--ss-font-display)" fontSize="42px" color="var(--ss-pink-ink)" lineHeight="1.1">
            {char.name}
          </Text>

          <Box display="flex" gap="8px" mt="8px" flexWrap="wrap">
            <Box px="10px" py="5px" borderRadius="999px" background="var(--ss-pink-50)" border="2px solid var(--ss-line)">
              <Text fontSize="8px" fontWeight="800" color="var(--ss-ink-3)" letterSpacing=".5px">
                NICKNAME
              </Text>
              <Text fontSize="12px" fontWeight="700" color="var(--ss-pink-ink)">
                {char.nickname}
              </Text>
            </Box>
            <Box
              px="10px"
              py="5px"
              borderRadius="999px"
              background="var(--ss-lavender-50)"
              border="2px solid var(--ss-line)"
              display="flex"
              alignItems="center"
            >
              <Text fontSize="12px" fontWeight="700" color="var(--ss-lavender-ink)">
                {char.animal}
              </Text>
            </Box>
            <Box
              px="10px"
              py="5px"
              borderRadius="999px"
              background="var(--ss-blue-50)"
              border="2px solid var(--ss-blue)"
              display="flex"
              alignItems="center"
            >
              <Text fontSize="12px" fontWeight="700" color="var(--ss-blue-ink)">
                {char.role}
              </Text>
            </Box>
          </Box>

          <Box mt="16px" p="14px 18px" borderRadius="16px" background="var(--ss-yellow-50)" border="2px solid var(--ss-yellow)">
            <Text fontSize="10px" fontWeight="800" letterSpacing="2px" color="var(--ss-yellow-ink)">
              FAVOURITE QUOTE
            </Text>
            <Text fontSize="15px" fontWeight="700" fontStyle="italic" color="var(--ss-ink)" mt="4px">
              "{char.favouriteQuote}"
            </Text>
          </Box>

          <Box display="grid" gridTemplateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap="14px" mt="16px">
            <Box p="14px" borderRadius="16px" background="var(--ss-paper-2)" border="2px solid var(--ss-paper-2)">
              <Text fontSize="10px" fontWeight="800" color="var(--ss-pink-ink)" letterSpacing="1px" mb="6px">
                LIKES ♡
              </Text>
              {char.likes.map((l) => (
                <Text key={l} fontSize="12.5px" fontWeight="600" color="var(--ss-ink)" mt="2px">
                  <Text as="span" color="var(--ss-pink-deep)">
                    ♡
                  </Text>{" "}
                  {l}
                </Text>
              ))}
            </Box>
            <Box p="14px" borderRadius="16px" background="#F8F7FC" border="2px solid #EEE7F6">
              <Text fontSize="10px" fontWeight="800" color="var(--ss-lavender-ink)" letterSpacing="1px" mb="6px">
                DISLIKES ✗
              </Text>
              {char.dislikes.map((d) => (
                <Text key={d} fontSize="12.5px" fontWeight="600" color="var(--ss-ink)" mt="2px">
                  <Text as="span" color="var(--ss-lavender)">
                    ✗
                  </Text>{" "}
                  {d}
                </Text>
              ))}
            </Box>
          </Box>

          <Box display="grid" gridTemplateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap="14px" mt="14px">
            <Box p="14px" borderRadius="16px" background="var(--ss-blue-50)" border="2px solid var(--ss-blue)">
              <Text fontSize="10px" fontWeight="800" color="var(--ss-blue-ink)" letterSpacing="1px" mb="4px">
                PERSONALITY
              </Text>
              <Text fontSize="12.5px" fontWeight="700" color="var(--ss-ink)">
                {char.personality}
              </Text>
            </Box>
            <Box p="14px" borderRadius="16px" background="var(--ss-pink-50)" border="2px solid var(--ss-line)">
              <Text fontSize="10px" fontWeight="800" color="var(--ss-pink-ink)" letterSpacing="1px" mb="4px">
                SPECIAL SKILL
              </Text>
              <Text fontSize="12.5px" fontWeight="700" color="var(--ss-ink)">
                {char.specialSkill}
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CharacterProfile;
