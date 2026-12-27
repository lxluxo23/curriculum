// Hand-drawn SVG objects for the "Fuera de horario" scene.

/**
 * The window, with the red MRC 300 and its cases parked outside.
 * The bike follows photos of the real one (public/img/fotos): black top case with a silver
 * lid, hand guards, a strip of bright tape on the fork and no windscreen. Both tyres stand
 * on y=309 and it stays within x 20–306, because Mañosa sits in front of the rest.
 * The page styles `.ray` (the beam) and `.head-l` (the lens) when the window is selected.
 */
export function WindowWithMoto() {
  return (
    <svg viewBox="0 0 404 352" aria-hidden="true">
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d4a8c" />
          <stop offset=".42" stopColor="#8b77a8" />
          <stop offset=".66" stopColor="#eaa27e" />
          <stop offset=".78" stopColor="#f7cf97" />
        </linearGradient>
        <linearGradient id="scene-tank" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4634f" />
          <stop offset=".45" stopColor="#d8322c" />
          <stop offset="1" stopColor="#9c1d1d" />
        </linearGradient>
        <linearGradient id="scene-ray" x1="0" x2="1">
          <stop offset="0" stopColor="#fff2b8" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff2b8" stopOpacity="0" />
        </linearGradient>
        <clipPath id="scene-pane">
          <rect x="14" y="14" width="376" height="312" />
        </clipPath>
      </defs>
      <rect className="frame" x="7" y="7" width="390" height="326" rx="3" fill="#8b77a8" stroke="#e9e0cf" strokeWidth="14" />
      <g clipPath="url(#scene-pane)">
        <rect x="14" y="14" width="376" height="312" fill="url(#scene-sky)" />
        <g fill="#fff6dc">
          <circle cx="60" cy="42" r="1.6" />
          <circle cx="128" cy="64" r="1.2" />
          <circle cx="196" cy="36" r="1.5" />
          <circle cx="330" cy="50" r="1.7" />
          <circle cx="272" cy="78" r="1.1" />
          <circle cx="366" cy="92" r="1.2" />
        </g>
        <path d="M14 214 52 172 78 186 122 128 150 158 172 142 214 186 246 160 286 112 322 156 346 140 390 186V260H14Z" fill="#6a6496" />
        <path
          d="M122 128 150 158 141 163 131 154 122 166 112 153 101 156ZM286 112 322 156 309 157 299 147 288 160 275 147 262 144ZM172 142 192 163 180 162 170 157 162 151Z"
          fill="#f6ddd0"
        />
        <path d="M14 232C70 206 120 222 170 214S290 198 390 220V270H14Z" fill="#474a7a" />
        <path d="M14 252H390V326H14Z" fill="#4b4a68" />
        <path d="M14 252H390V260H14Z" fill="#8d86a0" />
        <path d="M352 262V96C352 82 342 78 326 80" fill="none" stroke="#26263f" strokeWidth="5" />
        <path d="M308 78H332L328 88H312Z" fill="#26263f" />
        <ellipse cx="320" cy="90" rx="9" ry="4" fill="#ffe7a3" />
        <path d="M311 92H329L372 318H262Z" fill="#ffe7a3" opacity=".16" />
        <ellipse className="bike-shade" cx="170" cy="312" rx="142" ry="8" fill="#25243c" opacity=".55" />
        <g className="bike">
          <path className="ray" d="M239 167 440 140V264L243 186.5Z" fill="url(#scene-ray)" />
          <defs>
            <g id="scene-moto-w" fill="none">
              <circle r="36.65" stroke="#17161c" strokeWidth="10.3" />
              <path
                d="M-42.5 0H42.5M-41.7-8.3L41.7 8.3M-39.3-16.3L39.3 16.3M-35.3-23.6L35.3 23.6M-30.1-30.1L30.1 30.1M-23.6-35.3L23.6 35.3M-16.3-39.3L16.3 39.3M-8.3-41.7L8.3 41.7M0-42.5V42.5M8.3-41.7L-8.3 41.7M16.3-39.3L-16.3 39.3M23.6-35.3L-23.6 35.3M30.1-30.1L-30.1 30.1M35.3-23.6L-35.3 23.6M39.3-16.3L-39.3 16.3M41.7-8.3L-41.7 8.3"
                stroke="#33343c"
                strokeWidth="6.2"
                strokeDasharray="4.7 75.6"
              />
              <path d="M-11.16-40.23A41.75 41.75 0 0 1 39.65-13.07" stroke="#8d909b" strokeWidth="1.8" strokeDasharray="6.2 2" />
              <path
                d="M1.6 4.1L29.5 5.2M3.9-2.1L26 15M-1.4 4.2L19.3 23M4.3 .9L10.3 28.2M-3.7 2.3L0 30M2.7 3.5L-10.3 28.2M-4.4-.6L-19.3 23M-.2 4.4L-26 15M-2.9-3.3L-29.5 5.2M-2.9 3.3L-29.5-5.2M-.2-4.4L-26-15M-4.4 .6L-19.3-23M2.7-3.5L-10.3-28.2M-3.7-2.3L0-30M4.3-.9L10.3-28.2M-1.4-4.2L19.3-23M3.9 2.1L26-15M1.6-4.1L29.5-5.2"
                stroke="#c9ccd3"
                strokeWidth="1.2"
              />
              <circle r="10.5" stroke="#aeb2bd" strokeWidth="10" />
              <circle r="12.2" stroke="#6d6f7a" strokeWidth="2" strokeDasharray="2 4.39" />
              <circle r="5.6" fill="#33343c" />
            </g>
          </defs>
          <path d="M194.3 153 197 164" stroke="#1d1c22" strokeWidth="2" />
          <rect x="186.8" y="143.3" width="8.6" height="10.8" rx="2" fill="#26242b" />
          <rect x="188.4" y="145" width="5.4" height="7.4" rx="1" fill="#aeb2bd" />
          <path d="M199 166.5 209 159" stroke="#17161c" strokeWidth="2.6" />
          <path
            d="M180.6 168.6Q181 165.4 185 163.2L190.5 161.4Q196 161 200 163.6L202 167.4 200 171.4 192 175H186Q180.8 173.4 180.6 168.6Z"
            fill="#1d1c22"
          />
          <path d="M185 163.2 190.5 161.4Q196 161 200 163.6L201.4 166.2Q196 163.4 191 163.8L185.4 165.6Z" fill="#3a3b44" />
          <path d="M84 277.5 154 267" stroke="#1d1c22" strokeWidth="2.4" />
          <use href="#scene-moto-w" x="79.5" y="266.5" />
          <circle cx="79.5" cy="266.5" r="28.9" fill="none" stroke="#33343c" strokeWidth="3.8" />
          <circle cx="79.5" cy="266.5" r="30.6" fill="none" stroke="#d8322c" strokeWidth="1.8" />
          <path d="M102.24 246.02A30.6 30.6 0 0 1 109.43 260.14" fill="none" stroke="#f4634f" strokeWidth="1.8" />
          <use href="#scene-moto-w" x="263.5" y="266.5" />
          <circle cx="263.5" cy="266.5" r="31.5" fill="none" stroke="#33343c" strokeWidth="3.8" />
          <circle cx="263.5" cy="266.5" r="33.2" fill="none" stroke="#d8322c" strokeWidth="1.8" />
          <path d="M266.97 233.48A33.2 33.2 0 0 1 294.28 254.06" fill="none" stroke="#f4634f" strokeWidth="1.8" />
          <path
            d="M67 253.2Q67 250.5 70 250.6L76 251.2Q78.6 251.6 78.5 254.2L78 259Q77.6 261.2 75 261L69 260.4Q66.4 260 66.6 257.4Z"
            fill="#d8322c"
          />
          <path d="M69.2 253.2 76 253.9" stroke="#f4634f" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M143 262 151.5 306M147.5 307.5H156" stroke="#17161c" strokeWidth="3" strokeLinecap="round" />
          <path d="M155.6 215h3.8L160 244 161 262H146.5L149 243.5 155.6 243Z" fill="#1d1c22" />
          <path d="M212 196 202.5 246" stroke="#17161c" strokeWidth="4.2" />
          <path d="M158 212h19.5v18.5H158z" fill="#17161c" />
          <path d="M156.3 215.5h3.2l.8 30h-3.2z" fill="#565963" />
          <rect x="164" y="215.5" width="8.5" height="12" rx="2" fill="#8d909b" />
          <path d="M174.5 243 177.6 209.5 208 210.5 202.4 243Z" fill="#1d1c22" />
          <path d="M189 215.2 188.5 226.6" stroke="#6d6f7a" strokeWidth="22.4" strokeDasharray="1.8 2.8" />
          <path d="M156 246.5 165 242H190L201 248.5 202.5 262 196.5 270.5 187 273.6 160 273 154.5 262Z" fill="#26242b" />
          <circle cx="176" cy="256" r="15" fill="#33343c" />
          <circle cx="176" cy="256" r="9" fill="#26242b" />
          <circle cx="176" cy="256" r="12.2" fill="none" stroke="#565963" strokeWidth="2" strokeDasharray="2 10.78" />
          <path d="M171.5 257.9h9" stroke="#8d909b" strokeWidth="1.6" />
          <circle cx="192.2" cy="257" r="5" fill="#33343c" />
          <path d="M163.96 247.57A14.7 14.7 0 0 1 186.03 245.25" fill="none" stroke="#565963" strokeWidth="1.6" />
          <path d="M197 230.4Q208.6 229.4 208.4 235.6 208 241.6 196 241.5L164 240.6" fill="none" stroke="#33343c" strokeWidth="4.4" />
          <path
            d="M159.6 233.4Q160 227 167 226.8L196 230.5Q203.5 232 203.5 236 203 240.5 197 240.5L166 240Q159.2 239.8 159.6 233.4Z"
            fill="#c9ccd3"
          />
          <path d="M163.4 228.9Q165 228.1 167 228.1L195.8 231.8" fill="none" stroke="#fbf8f2" strokeWidth="1.5" />
          <path d="M162 238.5Q163.5 239.8 166 239.9L197 240.4Q200.5 240.3 202.2 238.5" fill="none" stroke="#8d909b" strokeWidth="1.6" />
          <path
            d="M171 231l-.7 3.8M177 231.7l-.7 3.8M183 232.4l-.7 3.8M189 233.1l-.7 3.8M195 233.8l-.7 3.8"
            stroke="#565963"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M157 271.6 186 273.5Q198.5 273 199.8 262L201 247.5" fill="none" stroke="#3a3b44" strokeWidth="3" strokeLinecap="round" />
          <rect x="155.5" y="268" width="10.5" height="4.6" rx="1.2" fill="#17161c" />
          <path d="M156.6 268.6h8.2" stroke="#8d909b" strokeWidth="1.6" />
          <path d="M150 255.5 80.5 266" stroke="#26242b" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M148.5 252.9 84 262.7" stroke="#565963" strokeWidth="1.6" />
          <circle cx="79.3" cy="268.3" r="9.3" fill="#1d1c22" />
          <path d="M72.4 269.8 79.6 268.7 80.4 274.2 73.2 275.4Z" fill="#c9ccd3" />
          <circle cx="80.6" cy="265.4" r="2.1" fill="#8d909b" />
          <path d="M110 224.5 119.5 227.5 118.5 239 110 241Z" fill="#6d6f7a" />
          <path d="M106 238.5 150 251M131.5 230 127.5 246" stroke="#1d1c22" strokeWidth="3.4" />
          <path d="M124.4 246.6h7" stroke="#8d909b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M50 186 73 180.5 110 197.5 112.3 219.4 106 202 60 192Z" fill="#17161c" />
          <path d="M108 198 142 203.5 150.5 211.5 156.5 214.5 156 243.5H150L128 222 112 219.5Z" fill="#1d1c22" />
          <text x="124" y="207.4" transform="rotate(19 124 207.4)" fontFamily="Spline Sans,sans-serif" fontWeight="700" fontSize="5.4" fill="#e6e7ea">
            MRC300
          </text>
          <path d="M124.5 223.5 150 241.5" stroke="#26242b" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M129.5 226.8 145 237.8" stroke="#d8322c" strokeWidth="2" />
          <path d="M109 204.5 128.5 218.5 112 219.5Z" fill="#d8322c" />
          <path d="M110.4 211.4 122 219 112 219.5Z" fill="#9c1d1d" />
          <path d="M152 255.5h.1M125.3 224h.1M149.2 241h.1" stroke="#8d909b" strokeWidth="3" strokeLinecap="round" />
          <path d="M213 170 242 231.4" stroke="#c8932c" strokeWidth="5" />
          <path d="M217.5 169 245.5 228.3" stroke="#e3a92f" strokeWidth="6.5" />
          <path d="M219.3 169.4 246.8 227.6" stroke="#f9dd8b" strokeWidth="1.8" />
          <path
            d="M243 262.2Q242.6 260.8 244.4 260.9L248.8 261.8Q250.6 262.3 250.5 264.6L250 274.2Q249.6 276.6 247.2 276.3L243.8 275.6Q241.8 275.2 242 272.8Z"
            fill="#d8322c"
          />
          <path d="M244.4 263.4 248.8 264.2" stroke="#f4634f" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M262.2 261 267.6 276.6" stroke="#c9ccd3" strokeWidth="6.4" strokeLinecap="round" />
          <circle cx="264.4" cy="267.2" r="1.9" fill="#565963" />
          <path d="M243.8 228.6 245 225.4 247.2 223.5 250.4 223.6 267.6 261 268 264.4 260.6 263.2Z" fill="#26242b" />
          <path d="M251 225.8 266.6 259.8" stroke="#6d6f7a" strokeWidth="1.6" />
          <path d="M253.2 236.4 257.4 246" stroke="#dcf23c" strokeWidth="4.2" />
          <path d="M229 229.8 243.6 232.3" stroke="#17161c" strokeWidth="2" />
          <circle cx="228.6" cy="229.7" r="3" fill="#17161c" />
          <circle cx="246" cy="232.5" r="3.5" fill="#f08a2c" />
          <path
            d="M163.5 186.5 168.2 182 171 178.6 180 174.3 190 173.6 201 177 213 182 221 186 234 191.5 238.5 197.5 238 201 233.5 211 228.5 221.5 220.5 231 208 227 205.3 220.3 198.5 213.6 196 210.5 170 214.2 152.4 216.3 144.3 210.8 139.5 202.5Z"
            fill="#1d1c22"
          />
          <path d="M169.5 181.5 180 175.5 190 174.8" fill="none" stroke="#aeb2bd" strokeWidth="1.6" />
          <path
            d="M169 189.5 179.5 178.3 189 177 201 181 220 186.5 233.7 192 238 197.5 233 199.2 201 196 173 192.3Z"
            fill="url(#scene-tank)"
          />
          <path d="M180.5 180.7 189.2 179.5 200 182.9" fill="none" stroke="#ffb7a6" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M181.2 185.8h.1M185.4 187.4 200.6 190.8" stroke="#fbf8f2" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M205 186.1 221.2 190.4" stroke="#d5d3cd" strokeWidth="4" strokeLinecap="round" />
          <path d="M205.6 186.3 220.6 190.3" stroke="#8d909b" strokeWidth="1.5" />
          <path d="M167.5 190 145.5 204 171 203.8 200 203.5 222 204.1 236.6 205.4 238 200.8 200 200.3 173 199.5Z" fill="#f3ece0" />
          <path d="M145.5 204 157.6 196.3 163.4 203.9Z" fill="#d5d3cd" />
          <path d="M166.6 192.2 175 193.6 170.2 199Z" fill="#d8322c" />
          <path
            d="M200.4 207.6 231 207.2 229 211 222.4 209.8 220.2 214.6 214.4 213.2 212.4 218.4 206.8 216.8 203.2 213.6Z"
            fill="#c9ccd3"
          />
          <path
            d="M208.4 223.2 213.6 221.6 215.6 217.8 220.8 219.4 223 214.8 228.6 215.6 228 220.2 220.2 229.4 209.8 226.2Z"
            fill="#d8322c"
          />
          <path
            d="M72.5 181Q72.8 179.4 75 179.6L100 183.8 130 188.6Q143 191.2 149.5 188.6 156 185.2 160.5 181.4 164.5 178.6 167 180L168.2 182 166 186.5 141.5 203.5 128 202.8 104 197.5 78 190.5Q72 188.5 72.5 181Z"
            fill="#2d2c34"
          />
          <path
            d="M75 180.9 100 185.1 130 189.9Q143 192.5 150.2 189.8 156.6 186.4 161.2 182.5 164.6 180 166.6 180.9"
            fill="none"
            stroke="#565963"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M222 157.5 226 153.2 229.5 154.8 236.5 162.5 240 167 244.3 181 244.5 187 238.5 190.6 233 191.8 229.8 189.6 224.2 177.6 221 165.5Z"
            fill="#1d1c22"
          />
          <path d="M224.6 158 230 157 234.8 163.8 233.6 169.4 227.6 168.2 224.2 162.6Z" fill="#c9ccd3" />
          <path d="M226.6 162.6 232.2 164.6" stroke="#d8322c" strokeWidth="1.7" strokeLinecap="round" />
          <path className="head-l" d="M238 164.4Q248.6 171 247.4 187.4L240 186.4 229.6 178.6 235.6 172.6Z" fill="#cfd2d8" />
          <path d="M229.6 178.6 240 186.4 247.4 187.4" fill="none" stroke="#8d909b" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M235.8 174.6 246.8 180.6 246.6 185.6 240.4 184.6 232.6 178.6Z" fill="#8d909b" opacity=".45" />
          <path d="M235.6 172.8 246.6 178.6" stroke="#fbf8f2" strokeWidth="1.5" opacity=".9" />
          <path
            d="M233.4 187.8 244.5 186.8 256 189.2 268.5 195.4 279.5 202.6 292 212 284 213.6 268 211 254 206.8 243 202.8 233.4 200.4Z"
            fill="#1d1c22"
          />
          <path
            d="M237.6 195.6Q242 193.8 245.4 194.8L247 197.6 249.4 195.6Q254 196.2 257.4 197.8L258.6 201 261.6 199.6 266 201.8 268.6 205.4 271.4 204.2Q279.6 207.8 288.4 212L283.6 212.6 268.2 210 254.4 205.8 243.4 201.8 237.6 199.8Z"
            fill="url(#scene-tank)"
          />
          <path d="M252.4 199.4h.1M275.4 208h.1" stroke="#1d1c22" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M254.8 193.8h.1M270.2 201.4h.1" stroke="#d8322c" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M265 207.2h.1M248.4 192.4h.1" stroke="#1d1c22" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M245 188.2 255.6 190.6 268 196.8 278.6 203.8" fill="none" stroke="#6d6f7a" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M258 205.3 270 208.7 279 210.3" fill="none" stroke="#ffb7a6" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M204.5 151 213.5 152.5 216.5 165 221.6 165.4 220.8 171.2 210.5 170.4 207.5 163Z" fill="#17161c" />
          <path d="M211.2 152.1 213.5 152.5 216.5 165 221.6 165.4 221.3 167.4 214.6 166.8Z" fill="#3a3b44" />
          <path d="M210.8 147 211.3 131" stroke="#1d1c22" strokeWidth="2.2" />
          <path
            d="M196.8 146.4Q198.4 143 203 143.2L216 145.4Q226.4 148.4 228.8 155.6 229.6 160.4 224.8 160.2L210 157.8Q199.6 156 197.2 151Z"
            fill="#26242b"
          />
          <path d="M206.6 147.6 216.4 149.4Q223.6 151.8 225.4 156.8L212.2 154.8Q207.4 152.8 206.6 147.6Z" fill="#c9ccd3" />
          <path d="M210.8 148.8l1.8 5.4M215 149.6l1.8 5.4M219 151.2l1.8 5" stroke="#565963" strokeWidth="1.5" />
          <path d="M199.4 145.4Q200.8 144.4 203.4 144.6L215.6 146.8Q223.8 149.2 226.8 154.4" fill="none" stroke="#6d6f7a" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="198.8" cy="148.4" r="2.2" fill="#aeb2bd" />
          <rect x="207.6" y="113" width="7.6" height="18.4" rx="3.2" transform="rotate(7 211 131)" fill="#26242b" />
          <path d="M215.4 117.4 214.3 127.4" stroke="#8d909b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M45.7 178.6 65.2 182 63.8 189.3 50.4 188.7Z" fill="#9c1d1d" />
          <path d="M49 181.6 62.4 184" stroke="#d8322c" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 170.4 71 180.8 82 189.6M56.5 173 65.5 181.5" fill="none" stroke="#17161c" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M62.5 181 71 180 72.5 187.5 64 188.2Z" fill="#17161c" />
          <path d="M30.4 167.6 73 174.8 72.4 179 30 171Z" fill="#3a3b44" />
          <g transform="rotate(9 74 175)">
            <path d="M23 142H80.5L75.5 170.5Q74.8 174 71.5 174H34Q30.6 174 29.8 170.8Z" fill="#26242b" />
            <path d="M27.6 161.5 77 161.5 75.5 170.5Q74.8 174 71.5 174H34Q30.6 174 29.8 170.8Z" fill="#1d1c22" />
            <path d="M31 146.5H60L52 158H33.6Z" fill="#3a3b44" />
            <path d="M27.6 160.8H77" stroke="#565963" strokeWidth="1.4" />
            <path d="M22.4 142.6 24.8 135.2Q25.6 132.8 28.4 132.8H75Q77.8 132.8 78.6 135.2L81 142.6Z" fill="#c9ccd3" />
            <path d="M25.6 134.6Q26.6 132.8 28.4 132.8H75Q77 132.8 78 134.6Z" fill="#fbf8f2" />
            <path d="M22.4 142.4H81" stroke="#8d909b" strokeWidth="2" />
            <path d="M22.8 143.4 24.6 135Q25.4 132.2 28.4 132.2H31.4L29.6 143.4ZM81.4 143.4 79 135Q78.2 132.2 75 132.2H72L74 143.4Z" fill="#26242b" />
            <rect x="75.5" y="129.5" width="11.5" height="24" rx="5.2" fill="#26242b" />
            <path d="M79 131.8Q83.6 131.6 84.8 135.6V146" fill="none" stroke="#565963" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="48" y="140.6" width="9" height="6.6" rx="1.4" fill="#17161c" />
            <path d="M50 142.6H55" stroke="#8d909b" strokeWidth="1.4" />
          </g>
          <path
            d="M37.5 203.5 42.3 195Q43.8 192.4 48 192.3L95 193Q101.5 193.6 104.5 199L109.8 210Q112.2 222 111 233 109.8 242 105.6 247.4 102 251.8 96 251.6L72 248.5 46 239.5 28 231.5 25.4 224.5Z"
            fill="#33343c"
          />
          <path
            d="M25.4 224.5 28 231.5 46 239.5 72 248.5 96 251.6Q102 251.8 105.6 247.4 109.8 242 111 233L107.5 232.5Q106.6 240 103 244 100 247.4 95 247.2L73 244.4 48 235.6 30 227.5Z"
            fill="#26242b"
          />
          <path d="M44.5 194.6Q46 193.6 48 193.5L95 194.2Q100.5 194.8 103.2 199.4" fill="none" stroke="#565963" strokeWidth="2.2" />
          <path
            d="M59.7 195.6 71 195.3 86.3 198.1 96.5 201.3 99.6 205.7 102.8 217 103 231 96.5 237.3 92.7 237.1 42.9 216.8 43.3 215.2 85 221.5 85.3 216.5 76.5 206.5Z"
            fill="#c9ccd3"
          />
          <path d="M103 231 96.5 237.3 92.7 237.1 42.9 216.8 62 221.5 92 232.5 100 228Z" fill="#aeb2bd" />
          <path d="M61.5 196.7 71 196.5 86 199.3 95.5 202.3" fill="none" stroke="#fbf8f2" strokeWidth="1.5" />
          <circle cx="81.9" cy="210.8" r="5.7" fill="#f3ece0" />
          <circle cx="81.9" cy="210.8" r="4.1" fill="#26242b" />
          <path d="M79.6 210.8h4.6" stroke="#d8322c" strokeWidth="1.8" />
          <path d="M38.2 204.2 42.9 208.5 42.7 211.4 34.4 220.3 26.2 224 25.6 220.9 28.1 214.6 33.2 207.6Z" fill="#d8322c" />
          <path d="M37.8 206.2 40.6 209 33.5 217.5 29.5 219Z" fill="#f4634f" />
        </g>
      </g>
      <path d="M14 82H390" stroke="#e9e0cf" strokeWidth="8" />
      <path d="M14 87H390" stroke="#a99c8a" strokeWidth="2" />
      <rect x="-8" y="333" width="420" height="19" rx="3" fill="#e9e0cf" />
      <rect x="-8" y="346" width="420" height="6" rx="3" fill="#b8ab97" />
    </svg>
  );
}
/** Mañosa, a long-haired calico, sitting on the window sill. Her patches follow her photos. */
export function Manosa() {
  return (
    <svg viewBox="0 0 120 158" aria-hidden="true">
      <defs>
        <clipPath id="scene-manosa-head">
          <path d="M33 44C28 26 28 14 32 6 42 10 50 17 55 24H67C72 17 80 10 90 6 94 14 94 26 89 44L93 51 88.6 52.4 90.4 59.4 84.6 59.6 83.4 66C77 70.4 70 72 61 72S45 70.4 38.6 66L37.4 59.6 31.6 59.4 33.4 52.4 29 51Z" />
        </clipPath>
        <clipPath id="scene-manosa-body">
          <path d="M32 154C14 150 16 124 24 106 28 90 35 76 44 66H78C88 76 95 90 99 106 106 126 108 150 90 154Z" />
        </clipPath>
      </defs>
      <g className="tail" fill="none" strokeLinecap="round">
        <path d="M86 147C99 148 107 157 107.4 170" stroke="#d7964f" strokeWidth="14" />
        <path d="M107.6 171C107.4 175 106.6 179 106 182 103 200 108 212 118 210" stroke="#2f2b33" strokeWidth="15" />
        <path d="M109 180C107.4 192 109 201 114 206" stroke="#5d5052" strokeWidth="2.4" />
      </g>
      <g clipPath="url(#scene-manosa-body)">
        <path d="M10 60H112V158H10Z" fill="#f7f1e6" />
        <path d="M92 104C102 122 106 146 90 154H78C94 140 94 122 92 104Z" fill="#dfd2c0" />
        <path d="M44 62 36 84 39 90 31 102 35 108 28 120 31 128 24 138 27 146 20 158H8V60Z" fill="#2f2b33" />
        <path d="M14 104 25 98 33 104 28 112 30 120 20 126 12 124Z" fill="#d7964f" />
        <path d="M78 62 86 82 83 90 91 100 88 108 95 118 112 124V60Z" fill="#2f2b33" />
        <path d="M112 118 95 116 91 126 95 134 90 146 98 158H114Z" fill="#d7964f" />
        <path d="M112 134 100 132 97 142 104 150H114Z" fill="#54393a" />
      </g>
      <path
        d="M41 66 37 78 42.5 76 41 88 48 84 48.5 95 55.5 89 61 100 66.5 89 73.5 95 74 84 81 88 79.5 76 85 78 81 66Z"
        fill="#fffaf0"
        stroke="#e2d6c5"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M45 114C43 128 43 140 43 148M77 114C79 128 79 140 79 148M61 126V150"
        fill="none"
        stroke="#d3c5b2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M38 157C36 148 42 144 49 144S60 148 59 157ZM63 157C62 148 67 144 74 144S86 148 84 157Z" fill="#fffaf0" />
      <path d="M46 157V152M52 157V152M71 157V152M77 157V152" stroke="#bcb0a4" strokeWidth="1.3" />
      <g clipPath="url(#scene-manosa-head)">
        <path d="M24 0H98V76H24Z" fill="#f7f1e6" />
        <path d="M24 24C34 22 46 26 53 34 57 40 55 48 50 52 43 57 34 57 26 53Z" fill="#d7964f" />
        <path
          d="M24 0H98V46C93 50 88 50 84.5 47 80 39 75 36 69.5 35.5L66 30 63.5 34 61 27 58 34 54.5 30C48 29 40 27 34 29L24 32Z"
          fill="#2f2b33"
        />
        <path d="M58.5 24 61 35 63.8 24 61 16Z" fill="#d7964f" />
        <path d="M44 16C47 18 50 22 51.5 26 47 26 44 22 44 16Z" fill="#d7964f" />
      </g>
      <path d="M36 27C34 20 34 16 35 12 41 15 46 20 49 25ZM86 27C88 20 88 16 87 12 81 15 76 20 73 25Z" fill="#e0a3a0" />
      <g className="eyes">
        <ellipse className="iris" cx="47" cy="43" rx="6.8" ry="6.2" fill="#c9c257" />
        <ellipse className="iris" cx="75" cy="43" rx="6.8" ry="6.2" fill="#c9c257" />
        <ellipse cx="47.5" cy="43" rx="2.8" ry="5.3" fill="#17151b" />
        <ellipse cx="74.5" cy="43" rx="2.8" ry="5.3" fill="#17151b" />
        <circle cx="49" cy="40.5" r="1.3" fill="#fff" />
        <circle cx="76" cy="40.5" r="1.3" fill="#fff" />
      </g>
      <g className="lids">
        <ellipse cx="47" cy="43" rx="7.5" ry="7" fill="#d7964f" />
        <ellipse cx="75" cy="43" rx="7.5" ry="7" fill="#2f2b33" />
        <path d="M41 44Q47 48 53 44" stroke="#8a4f1c" strokeWidth="1.5" fill="none" />
        <path d="M69 44Q75 48 81 44" stroke="#8b8494" strokeWidth="1.5" fill="none" />
      </g>
      <path d="M57 53H65L61 58Z" fill="#d88a8a" />
      <path d="M56.6 53.2h.1M65 54h.1" stroke="#5d3b36" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M61 58V61M61 61Q57 65 53 62M61 61Q65 65 69 62" fill="none" stroke="#5d4f50" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M45 58 22 54M45 61 23 64M77 58 100 54M77 61 99 64" stroke="#fffaf0" strokeWidth="1" opacity=".85" />
    </svg>
  );
}

/** The cassette. Its reels spin while music plays. */
export function Tape({ title, side }: { title: string; side: string }) {
  return (
    <svg viewBox="0 0 250 160" aria-hidden="true">
      <ellipse cx="125" cy="158" rx="124" ry="7" fill="#3f2510" opacity=".5" />
      <g className="ol">
        <rect width="250" height="158" rx="11" fill="#2e2925" />
        <rect x="2" y="2" width="246" height="154" rx="10" fill="none" stroke="#5a5148" strokeWidth="2" />
        <rect x="16" y="13" width="218" height="104" rx="5" fill="#fbf8f2" />
        <path d="M16 18a5 5 0 0 1 5-5H229a5 5 0 0 1 5 5V25H16Z" fill="#2b47c6" />
        <text x="28" y="45" fontFamily="Young Serif,serif" fontSize="17" fill="#2b2520">
          {title}
        </text>
        <text x="222" y="45" textAnchor="end" fontFamily="Spline Sans,sans-serif" fontWeight="600" fontSize="14" fill="#2b47c6">
          {side}
        </text>
        <path d="M28 53H222" stroke="#c9bda9" />
        <rect x="42" y="62" width="166" height="46" rx="23" fill="#1d1916" />
        <rect x="102" y="70" width="46" height="30" rx="3" fill="#4b4038" />
        <path d="M102 70H122C129 80 129 90 122 100H102Z" fill="#73523a" />
        <g fill="#f4ecdc">
          <g className="reel">
            <circle cx="69" cy="85" r="17" />
            <g fill="#1d1916">
              <circle cx="69" cy="85" r="8" />
              <path d="M66.5 69h5v7h-5zM66.5 94h5v7h-5zM53 82.5h7v5h-7zM78 82.5h7v5h-7z" />
            </g>
          </g>
          <g className="reel">
            <circle cx="181" cy="85" r="17" />
            <g fill="#1d1916">
              <circle cx="181" cy="85" r="8" />
              <path d="M178.5 69h5v7h-5zM178.5 94h5v7h-5zM165 82.5h7v5h-7zM190 82.5h7v5h-7z" />
            </g>
          </g>
        </g>
        <path d="M52 158 62 126H188L198 158Z" fill="#3d3630" />
        <circle cx="82" cy="143" r="5" fill="#1d1916" />
        <circle cx="168" cy="143" r="5" fill="#1d1916" />
        <rect x="108" y="138" width="10" height="10" fill="#1d1916" />
        <rect x="132" y="138" width="10" height="10" fill="#1d1916" />
        <g fill="#847868">
          <circle cx="9" cy="9" r="3" />
          <circle cx="241" cy="9" r="3" />
          <circle cx="9" cy="149" r="3" />
          <circle cx="241" cy="149" r="3" />
        </g>
      </g>
    </svg>
  );
}
/** The desk lamp. */
export function Lamp() {
  return (
    <svg viewBox="0 0 150 270" aria-hidden="true">
      <defs>
        <linearGradient id="scene-bm" x1=".62" y1="0" x2=".5" y2=".92">
          <stop offset="0" stopColor="#ffe6a0" stopOpacity=".62" />
          <stop offset="1" stopColor="#ffe6a0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="beam" d="M4 72 58 50 92 290H-170Z" fill="url(#scene-bm)" />
      <ellipse cx="104" cy="266" rx="44" ry="6" fill="#3f2510" opacity=".5" />
      <path d="M62 264C62 252 80 246 104 246S146 252 146 264Z" fill="#dca73a" />
      <path d="M70 257C78 250 90 249 104 249" stroke="#f9dd8b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M104 248 134 146 56 34" fill="none" stroke="#c8932c" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M111 214 126 164" stroke="#f3cf86" strokeWidth="2" strokeLinecap="round" />
      <path d="M118 146 104 124" stroke="#6c5a3a" strokeWidth="3" strokeDasharray="2 3" />
      <circle cx="134" cy="146" r="8.5" fill="#8d6722" />
      <circle cx="134" cy="146" r="3.5" fill="#f3cf86" />
      <g transform="rotate(-26 40 48)">
        <ellipse className="bulb" cx="36" cy="70" rx="17" ry="10" fill="#fff4c9" />
        <path d="M28 16H50C58 34 72 44 74 66H0C4 44 20 34 28 16Z" fill="#e8b840" />
        <path d="M50 16C58 34 72 44 74 66H58C56 46 46 34 42 16Z" fill="#c8932c" />
        <path d="M14 58C18 46 26 38 31 26" stroke="#fbe6a3" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="27" y="7" width="24" height="12" rx="5" fill="#8d6722" />
      </g>
    </svg>
  );
}
/** The monitor running CachyOS. */
export function Monitor({ caption }: { caption: string }) {
  return (
    <svg viewBox="0 0 360 306" aria-hidden="true">
      <defs>
        <linearGradient id="scene-wp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12303f" />
          <stop offset=".55" stopColor="#14606a" />
          <stop offset="1" stopColor="#2aa58e" />
        </linearGradient>
        <radialGradient id="scene-hl">
          <stop offset="0" stopColor="#5fd6c4" stopOpacity=".75" />
          <stop offset="1" stopColor="#5fd6c4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="halo" cx="180" cy="115" rx="330" ry="235" fill="url(#scene-hl)" />
      <ellipse cx="180" cy="301" rx="92" ry="6" fill="#3f2510" opacity=".5" />
      <g className="ol">
        <path d="M154 222H206L212 288H148Z" fill="#37333a" />
        <path d="M154 222H206L207 236H153Z" fill="#211f25" />
        <path d="M96 302C96 292 116 286 180 286S264 292 264 302Z" fill="#4a454e" />
        <rect width="360" height="228" rx="11" fill="#1f1d22" />
        <rect x="1.5" y="1.5" width="357" height="225" rx="10" fill="none" stroke="#55505a" strokeWidth="1.5" />
        <rect x="11" y="11" width="338" height="200" rx="3" fill="url(#scene-wp)" />
        <path d="M11 170 90 100 150 150 230 70 349 176V208a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill="#0c2733" opacity=".38" />
        <path d="M11 196 120 134 210 190 349 110V208a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill="#0c2733" opacity=".38" />
        <g className="osw">
          <rect x="58" y="38" width="244" height="132" rx="7" fill="#fbf8f2" />
          <path d="M58 45a7 7 0 0 1 7-7H295a7 7 0 0 1 7 7V56H58Z" fill="#e3dac9" />
          <circle cx="70" cy="47" r="3.5" fill="#2b47c6" />
          <circle cx="81" cy="47" r="3.5" fill="#b9ad99" />
          <g fill="none" strokeWidth="11" strokeLinejoin="miter">
            <path d="M124 80H96L79 108 96 136H124" stroke="#0f8f7e" />
            <path d="M121 97H107L100 108 107 119H121" stroke="#34c9ae" strokeWidth="7" />
          </g>
          <text x="146" y="106" fontFamily="Young Serif,serif" fontSize="29" fill="#2b2520">
            CachyOS
          </text>
          <text x="147" y="128" fontFamily="Spline Sans,sans-serif" fontSize="13.5" fill="#5f564d">
            {caption}
          </text>
        </g>
        <rect x="112" y="186" width="136" height="19" rx="6" fill="#0c2733" opacity=".75" />
        <g>
          <rect x="121" y="190" width="11" height="11" rx="3" fill="#34c9ae" />
          <rect x="140" y="190" width="11" height="11" rx="3" fill="#f1dd8c" />
          <rect x="159" y="190" width="11" height="11" rx="3" fill="#8fa3ff" />
          <rect x="178" y="190" width="11" height="11" rx="3" fill="#e08a3c" />
          <rect x="197" y="190" width="11" height="11" rx="3" fill="#fbf8f2" />
        </g>
        <circle cx="180" cy="219.5" r="2" fill="#5fd6c4" />
      </g>
    </svg>
  );
}
/** The keyboard in front of the monitor. */
export function Keyboard() {
  return (
    <svg aria-hidden="true" viewBox="0 0 250 32">
      <path d="M14 3H236L250 27H0Z" fill="#e9e0cf" />
      <path d="M0 27H250V31H0Z" fill="#a4957f" />
      <path d="M19 8H231M14 14.5H236M9 21H241" stroke="#6d6358" strokeWidth="4.2" strokeDasharray="9 2.6" />
      <path d="M78 21H168" stroke="#6d6358" strokeWidth="4.2" />
    </svg>
  );
}
/** Popy, long-haired, grey above and white below, asleep on the desk. */
export function Popy() {
  return (
    <svg viewBox="0 0 240 114" aria-hidden="true">
      <ellipse cx="122" cy="108" rx="116" ry="7" fill="#3f2510" opacity=".5" />
      <g className="ol">
        <g className="breath">
          <path d="M40 108C24 96 34 58 62 40 88 22 130 14 166 24 206 36 230 66 228 92 227 104 216 109 200 109Z" fill="#8f949d" />
          <path d="M166 24C206 36 230 66 228 92 227 104 216 109 200 109H150C196 100 206 60 166 24Z" fill="#777c86" />
          <path d="M58 108C66 84 104 74 142 82 172 88 200 98 206 109H66Z" fill="#fbf6ec" />
          <path d="M148 107C140 84 162 66 186 72 204 77 212 94 206 107Z" fill="#868b95" />
        </g>
        <path d="M214 96C214 110 178 109 146 107S100 103 88 106" fill="none" stroke="#868b95" strokeWidth="14" strokeLinecap="round" />

        <path d="M93 105.5H88" stroke="#6f747e" strokeWidth="14" strokeLinecap="round" />
        <path d="M22 108C14 106 14 96 24 95L74 96C82 98 82 107 74 108Z" fill="#fbf6ec" />
        <path d="M22 107V101M29 107V101" stroke="#a5988a" strokeWidth="1.6" />
        <path
          d="M14 74C12 58 14 44 19 35 29 38 37 44 42 50L62 49C67 42 75 36 86 33 91 44 92 58 89 74L96 79 90 81.4 92.4 88.4 85 88.6 83.4 95 76 94C69 99.4 61 102 51 102S34 99.4 27 94L19.6 95 18 88.6 10.6 88.4 13 81.4 7 79Z"
          fill="#a9aeb8"
        />
        <path d="M21 53C20 48 21 44 22 41 28 44 32 47 35 51ZM83 51C84 46 84 42 82 39 76 42 72 46 69 50Z" fill="#dba9a2" />

        <path d="M52 50C55 60 60 68 62 78H42C44 68 49 60 52 50Z" fill="#fbf6ec" />
        <path d="M52 76C60 76 70 82 68 90 65 98 58 101 52 101S39 98 36 90C34 82 44 76 52 76Z" fill="#fbf6ec" />
        <g className="eye-shut" fill="none" stroke="#2e2723" strokeWidth="2.6" strokeLinecap="round">
          <path d="M27 73Q34 79 41 74" />
        </g>
        <path d="M63 74Q70 79 77 73" fill="none" stroke="#2e2723" strokeWidth="2.6" strokeLinecap="round" />
        <g className="eye-open">
          <path d="M26 74Q34 66 42 75 34 81 26 74Z" fill="#d3b954" />
          <ellipse cx="34" cy="74" rx="2.3" ry="3.6" fill="#1d1916" />
          <path d="M25 74Q34 66 43 75" fill="none" stroke="#2e2723" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <path d="M47 80H57L52 86Z" fill="#c67f76" />
        <path d="M52 86V89Q47 94 43 90M52 89Q57 94 61 90" fill="none" stroke="#6a5850" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M38 87 8 82M38 91 10 96M66 87 96 82M66 91 94 96" stroke="#fffaf0" strokeWidth="1.1" opacity=".9" />
      </g>
    </svg>
  );
}
/** A stack of games, with a crowbar on top. */
export function Games() {
  return (
    <svg viewBox="0 0 170 197" aria-hidden="true" fontFamily="Spline Sans,sans-serif" fontWeight="600" fontSize="12.5">
      <ellipse cx="86" cy="194" rx="84" ry="5" fill="#2a1a14" opacity=".45" />
      <g className="ol">
        <g className="bar-hl">
          <path d="M22 58 134 20" stroke="#b5291f" strokeWidth="8" strokeLinecap="round" />
          <path d="M24 54.5 132 18" stroke="#ea6a55" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M132 20.5C146 15 156 20 154 32 153 40 146 42 143 38"
            fill="none"
            stroke="#b5291f"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path d="M24 57 8 65" stroke="#8e8a90" strokeWidth="7" strokeLinecap="round" />
          <path d="M149 40 142 38" stroke="#8e8a90" strokeWidth="7" strokeLinecap="round" />
        </g>
        <rect x="16" y="62" width="142" height="28" rx="2" fill="#d47a22" />
        <path d="M16 64a2 2 0 0 1 2-2H156a2 2 0 0 1 2 2V66H16Z" fill="#f2a85a" />
        <circle cx="33" cy="77" r="9" fill="none" stroke="#2b1a0c" strokeWidth="2" />
        <path d="M29.5 71.5H32L37 82M33.5 75.5 29.5 82" fill="none" stroke="#2b1a0c" strokeWidth="2" />
        <text x="50" y="81.5" fill="#2b1a0c" fontSize="14">
          Half-Life 2
        </text>
        <rect x="6" y="90" width="152" height="22" rx="2" fill="#20386b" />
        <path d="M6 90H158V93H6Z" fill="#46639f" />
        <text x="18" y="106" fill="#f3d27c">
          World of Warcraft
        </text>
        <rect x="14" y="112" width="148" height="20" rx="2" fill="#0f4d52" />
        <path d="M14 112H162V115H14Z" fill="#2c7a7d" />
        <text x="26" y="127" fill="#e6d9b0">
          League of Legends
        </text>
        <rect x="4" y="132" width="150" height="20" rx="2" fill="#e2c169" />
        <path d="M4 132H154V135H4Z" fill="#f6e0a0" />
        <text x="16" y="147" fill="#2b2520">
          Counter-Strike 2
        </text>
        <rect x="10" y="152" width="154" height="21" rx="2" fill="#4a4657" />
        <path d="M10 152H164V155H10Z" fill="#716c82" />
        <text x="22" y="168" fill="#f0e9f7">
          Warframe
        </text>
        <rect x="3" y="173" width="156" height="21" rx="2" fill="#7c1717" />
        <path d="M3 173H159V176H3Z" fill="#b8392f" />
        <text x="15" y="189" fill="#f7dcd3">
          Killing Floor 1 + 2
        </text>
      </g>
    </svg>
  );
}
