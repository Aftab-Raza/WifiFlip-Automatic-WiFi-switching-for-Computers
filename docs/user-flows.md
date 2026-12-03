# User flows

## First launch

```mermaid
flowchart TD
 A[Install wififlip and open setup] --> B[Choose saved default Wi-Fi]
 B --> C[Select and rank alternate profiles]
 C --> D{Enable Chrome integration?}
 D -->|Yes| E[Open store listing and approve extension]
 E --> F{Pairing verified?}
 F -->|Yes| G[Enable automatic switching]
 F -->|No| H[Show retry or desktop-only option]
 H --> D
 D -->|Desktop only| G
 G --> I[Tray shows current network and mode]
```

## From a lecture to Telegram and back

```mermaid
flowchart TD
 A[Lecture playing on campus Wi-Fi] --> B[User opens Telegram with saved alternate rule]
 B --> C{Selected hotspot visible?}
 C -->|No| D[Stay on campus Wi-Fi and show unavailable]
 C -->|Yes| E{Lecture pause confirmed?}
 E -->|No| F[Keep current Wi-Fi and report pause failure]
 E -->|Yes| G[Connect to highest ranked available hotspot]
 G --> H{Connection verified?}
 H -->|No| I[Try next alternate or restore default]
 H -->|Yes| J[Show actual hotspot and Telegram rule]
 J --> K[User returns to lecture]
 K --> L{Default connection restored?}
 L -->|Yes| M[Resume eligible lecture]
 L -->|No| N[Keep lecture paused and show current network]
```

## First visit to an unfamiliar site

```mermaid
flowchart LR
 A[Open new domain on default] --> B{Page result}
 B -->|Works| C[Cache success and stay]
 B -->|Recognized block| D[Remember block for this network]
 D --> E[Use protected fallback flow]
 B -->|Uncertain| F[Show reason and offer one-time retry]
 F -->|User chooses hotspot| E
```
