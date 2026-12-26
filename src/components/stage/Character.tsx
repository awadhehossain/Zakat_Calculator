/** An original cartoon of an everyday man. Feet at (0, 0), about 360 units tall. */
const SKIN = '#c98f63'
const SKIN_SHADE = '#b0764c'
const HAIR = '#2c1e18'
const CLOTH = '#fffdf8'
const FOLD = '#dfe3e8'
const BRASS = '#d9a441'

export function Character() {
  return (
    <g>
      <ellipse cy="4" rx="104" ry="13" fill="#000" opacity=".22" />
      <g fill="#6d4527"><ellipse cx="-27" cy="-4" rx="25" ry="9" /><ellipse cx="27" cy="-4" rx="25" ry="9" /></g>
      <path d="M-42-64h34l-4 58h-28ZM8-64h34l-2 58H12Z" fill={FOLD} />

      <g className="breathe">
        {/* resting arm */}
        <path d="M-58-203Q-92-168-86-118" fill="none" stroke={FOLD} strokeWidth="38" strokeLinecap="round" />
        <path d="M-58-203Q-90-168-84-120" fill="none" stroke={CLOTH} strokeWidth="32" strokeLinecap="round" />
        <circle cx="-85" cy="-93" r="15" fill={SKIN} />
        <path d="M-101-111h33" stroke={BRASS} strokeWidth="4" />

        {/* waving arm: the forearm turns at the elbow */}
        <g className="wave" style={{ transformOrigin: '104px -176px' }}>
          <path d="M126-262v-24M117-262l-8-22M135-262l7-22M113-254l-14-8" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
          <circle cx="125" cy="-255" r="17" fill={SKIN} />
          <path d="m104-176 18-56" stroke={FOLD} strokeWidth="38" strokeLinecap="round" />
          <path d="m103-177 18-55" stroke={CLOTH} strokeWidth="32" strokeLinecap="round" />
          <path d="m108-242 30 9" stroke={BRASS} strokeWidth="4" />
        </g>
        <path d="m54-200 50 24" stroke={CLOTH} strokeWidth="37" strokeLinecap="round" />

        {/* panjabi */}
        <path d="M-54-224C-76-196-80-96-84-50Q0-28 84-50C80-96 76-196 54-224Q0-244-54-224Z" fill={CLOTH} />
        <path d="M54-224C76-196 80-96 84-50Q66-44 46-41 58-130 34-229Z" fill={FOLD} opacity=".75" />
        <path d="M-50-52q6-60 2-104M-4-40v-92" stroke={FOLD} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M-82-60Q0-38 82-60" fill="none" stroke={BRASS} strokeWidth="4" />
        <path d="M-13-232h26v88q-13 14-26 0Z" fill="#f4ecd8" stroke={BRASS} strokeWidth="2.500" />
        {[-212, -190, -168].map((y) => <circle key={y} cy={y} r="4" fill={BRASS} />)}

        {/* neck and collar */}
        <path d="M-19-256h38v24q-19 14-38 0Z" fill={SKIN_SHADE} />
        <path d="M-27-240Q0-216 27-240l3 14Q0-202-30-226Z" fill={CLOTH} stroke={BRASS} strokeWidth="2.500" />

        {/* head */}
        <circle cx="-55" cy="-292" r="11" fill={SKIN_SHADE} /><circle cx="55" cy="-292" r="11" fill={SKIN_SHADE} />
        <path d="M-55-306C-55-368 55-368 55-306 57-262 34-234 0-234S-57-262-55-306Z" fill={SKIN} />
        {/* beard */}
        <path d="M-56-304C-60-244-30-222 0-222S60-244 56-304C50-276 38-270 24-272 12-280-12-280-24-272-38-270-50-276-56-304Z" fill={HAIR} />
        {/* smile */}
        <path d="M-17-263Q0-243 17-263Q0-268-17-263Z" fill="#fff" stroke="#7a2f25" strokeWidth="2.500" strokeLinejoin="round" />
        <circle cx="-34" cy="-283" r="9" fill="#e07f5f" opacity=".38" /><circle cx="34" cy="-283" r="9" fill="#e07f5f" opacity=".38" />
        <path d="M0-299q8 12-1 15" fill="none" stroke={SKIN_SHADE} strokeWidth="4" strokeLinecap="round" />
        <g className="blink">
          <ellipse cx="-21" cy="-302" rx="6.500" ry="8.500" fill="#21160f" /><ellipse cx="21" cy="-302" rx="6.500" ry="8.500" fill="#21160f" />
          <circle cx="-18.500" cy="-305" r="2.500" fill="#fff" /><circle cx="23.500" cy="-305" r="2.500" fill="#fff" />
        </g>
        <path d="M-32-319q10-8 20-2M12-321q10-6 20 2" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
        {/* tupi */}
        <path d="M-56-326C-56-382 56-382 56-326Q0-342-56-326Z" fill={CLOTH} />
        <path d="M-57-326Q0-343 57-326l-1-14Q0-357-56-340Z" fill="#f4ecd8" stroke={BRASS} strokeWidth="2" />
        <path d="m-36-338 6-5 6 3-6 5ZM-6-345l6-4 6 4-6 4ZM24-340l6-3 6 5-6 3Z" fill={BRASS} />
      </g>
    </g>
  )
}
