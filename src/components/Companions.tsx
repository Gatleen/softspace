import { useEffect, useState } from "react";
import { Box, SimpleGrid, Text, Image } from "@chakra-ui/react";
import CharacterProfile from "./CharacterProfile";
import companionData from "../data/companions.json";
import { recordCompanionViewed } from "../lib/achievements";

// Soft pastel gradients cycled across the companion picker cards.
// Shared (by index) with CharacterProfile's accent-gradient panel.
const COMPANION_GRADIENTS = [
  "linear-gradient(150deg,var(--ss-paper-2) 0%,var(--ss-pink-50) 45%,var(--ss-lavender) 100%)",
  "linear-gradient(150deg,#FFFDF6 0%,var(--ss-blue-50) 45%,var(--ss-line) 100%)",
  "linear-gradient(150deg,var(--ss-lavender-50) 0%,var(--ss-lavender) 45%,var(--ss-blue) 100%)",
  "linear-gradient(150deg,#FFF9F0 0%,#FBE7CF 45%,var(--ss-line) 100%)",
  "linear-gradient(150deg,#F4FBFF 0%,var(--ss-blue) 45%,var(--ss-lavender) 100%)",
  "linear-gradient(150deg,#FFFFFF 0%,#F6E4EF 45%,var(--ss-blue-50) 100%)",
];

const Companions = () => {
  const [selected, setSelected] = useState(companionData.characters[0]);

  // Visiting Friends counts the default-selected companion as viewed too.
  useEffect(() => {
    recordCompanionViewed(companionData.characters[0].name);
  }, []);

  return (
    <Box>

      <Box display="flex" flexDirection={{ base: "column", lg: "row" }} gap="22px" alignItems="flex-start">
        {/* Sticker Selection Sidebar */}
        <Box
          w={{ base: "100%", lg: "400px" }}
          flexShrink={0}
          bg="var(--ss-paper)"
          border="3px solid var(--ss-line-2)"
          borderRadius="26px"
          p="20px"
          boxShadow="inset 0 0 26px var(--ss-line-2)"
        >
          <Text
            fontFamily="var(--ss-font-display)"
            fontSize="28px"
            color="var(--ss-pink-ink)"
            textAlign="center"
            letterSpacing="1px"
            mb="16px"
          >
            MY BESTIES
          </Text>

          <Box
            maxHeight="500px"
            overflowY="auto"
            pr="6px"
            css={{
              "&::-webkit-scrollbar": { width: "6px" },
              "&::-webkit-scrollbar-thumb": {
                background: "var(--ss-line-2)",
                borderRadius: "10px",
              },
            }}
          >
            <SimpleGrid columns={3} gap="12px">
              {companionData.characters.map((char, i) => {
                const isSelected = selected.name === char.name;
                return (
                  <Box
                    key={char.name}
                    as="button"
                    onClick={() => { setSelected(char); recordCompanionViewed(char.name); }}
                    p="8px"
                    borderRadius="18px"
                    background={COMPANION_GRADIENTS[i % COMPANION_GRADIENTS.length]}
                    border="3px solid"
                    borderColor={isSelected ? "var(--ss-pink-ink)" : "white"}
                    cursor="pointer"
                    textAlign="center"
                  >
                    <Image src={char.image} alt="" w="full" h="78px" objectFit="contain" imageRendering="pixelated" />
                    <Text
                      fontSize="9.5px"
                      fontWeight="800"
                      color="var(--ss-ink-3)"
                      mt="4px"
                      overflow="hidden"
                      textOverflow="ellipsis"
                      whiteSpace="nowrap"
                    >
                      {char.nickname}
                    </Text>
                  </Box>
                );
              })}
            </SimpleGrid>
          </Box>
        </Box>

        {/* Diary Page Panel */}
        <Box flex="1" minW={0}>
          <CharacterProfile char={selected} />
        </Box>
      </Box>
    </Box>
  );
};

export default Companions;
