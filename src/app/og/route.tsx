import { ImageResponse } from "next/og";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

/** Light parent emblem on transparent background (240x240), rendered by sharp. */
const OG_EMBLEM = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAYAAAA+VemSAAAACXBIWXMAAAsTAAALEwEAmpwYAAAYD0lEQVR4nO2dfZAcxXnGl684fMQGHBtjwDjEJsQ2SaVsEgWw49ikIuzgKCY4+cMOBX9Qjh2CTDmmUpUYgiND7HIw8adAO3MSoWIuIaQsG8SHtvuQELY4YyGfrvskhAxOXBDxodNMz+3MSZrUO7t3XA5xdz3bMz098/yquqDgdrfnnX62Z/vtfp9WCwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAIYRpeGqYRMO6rwviaH0URWcU0ysAwIKkaXpEGEd/EcbRC2ESpbrhoteEsZoMEnVNmqZHIdwAlMRkt/v2MFadTIT9pvsec18bxOqRIA7eWUxvAQAZaZoeEybRdUGsunMFOKiA+yJOgljdnKbpLyLcABhmfxJdGCZqfL7wTAn45aZ2BdNTH8QNBMAAL6UvnRjG0a1BrA6+uuhMCjibjQ8FiVo3mU6+HjcRgJyorrokSKKfLSS2IgQ82+LoWVooww0EQAOl1JvDJLp7SSIrUsCzM3L0/SiKzsRNBGAB0jQ9UiXqqjBW+3UEVrSA+4/VihbQkHIC4DAEcXBuEEeP6gqrLAHPCjmJHleJejduIgC9WffYIFY3BLGK84qqTAH3Z+NpWlhL0/R43ETQWPYn0fvCRIlBxGRDwC/Pxmp3MD31B8VEB4CKsi/dd1KQRKspXWNCSLYEPKcN70/3v6GYaAFQIYI4uiyMo+cMC8i2gCnl9AItwBUTNQAsMzU19dYgju4zLpyqCHhWyIpNdrtnFxNFAEomTdOj6cRPGKugMNFUScC9Ra6IFuZo73YxUQWgBMI4/M0gjrYWKZYqCnhWyEm0TSXqvGKiC0DxqaGkDKFUVcBzU07PpekJxUQbAIME01PvDxM1UZZAqi7gl2djtSecDpdjsIFKsi/ddzKlhsoWhisCntOGgzR4YzF3AYD8qaH/tSgKlwRMKacXKeVEZYEw4IA1pqamzgpj9YBVMbgo4Fkhq5H93e45xdwdABZJDQWxCq2LwGUB//+U0y9gwIHCCePwt4IkGrU98Osi4Dltu0rUsmLuGmg8aZoeR0XfglgdqMBgr6OAaTY+SAuBe9P0lxo/4IA5wunwQ0Gifmp7gNddwLNCTqL/2d9VH8UYBgMRpMEpVNzN9oBumoBnhRxH65VSp2MYg7yuB8/bHsRNFnDW4uilvnvEkRjGYFH2TU29LYzVQ9YHLgQ8T8hq0/5u99cxhMFirgdTtsUIAR8+BnPcI16DYQxmmUyi88MkGrMtQgh4qTFQO4Ppqd/HEG44z6fpa/uuB5VMDek03Wu33d9B24x7xL5038nFjA7ggOuBesb2QISABxVy9HPai257PIGSDbFtCw4CNj0jRzAsb5Ihdt2abjxs97eQFsOwvDGG2HVrujGx3d8iWwDD8vobYtet6cbGdn9LEHECw/IaG2LXrenGx3Z/y2sKhuV1NMSuW9ONk+3+ltkCGJbXzxC7bk03Vrb7a6XFMCyvjSF23ZpuzGz312YLYFjuviF23Zpu7Gz313YLYFjutiF2bVqsNgfTUxflWuSL1YNh04WcwLDcSUPspgp3PhByBMNyFw2xmy7cw8S28TNyAMNydwyxnWsFCXc+EHJE8YZhedUNsZ1pJQl3Po0XcgzD8kobYle+WRLufCBkBcPyKhpiV7ZVRLjzabKQAxiWV88Qu3KtosKdT6OFnMCwvDKG2JVpjgh3Pk0VcgDD8moYYltvjgp3Po0VctJww3LbhtgQrlmaKuSwiYblVTDELr3VZMZdjEYKOW6IYXmVDLEh3GJpppBVPQ3Lq2iIXcLNbMSMuxhNE3JQN8PyqhpiF9yutx33qkG1ySpwX9ISm9uG5VU3xIZ4y6dpIg5cNSx3wRC7oIaZd7Gx0TARhy4ZlrtkiA3x2qOJIg6rbFjuoiG24YaZV5OmijismmG5q4bYEK99GivipAKG5a4bYhtqmHkHpMkiDmwZltfBEBvirQ5NFnFYpmF5nQyxXZ55h9Pho4Z2bvzVIckv9iS/1pfs277kGzzJtviSbfcF2+1J9qInWdxvL9J/o//X+xu+gV7Tluwz9B70XvSeNq+p6SIOijYsr5shtkvivWPnD17bHmd/5Av2FV+yH5EofclTo03wLr139hkTnQ+vEZtLz102XcRhkYblQRLdY/vimiReT/BzfclWeZI/6ks+bVywi7fp/mz9hTXj7F1lXTdEHFHe+B7jgY2i6IyGOyAULt7bx7acPCT4VZ7gmy0IdpEZmu3wJL/OH2NvKjoOjRZxrPaT1goJbJColdYvsIbibU+wi3zBvu8JfsC6UJcyMwv+PU+OfKDImDRVxEGiVhYW1DRNj8LBBLPC7T8ipy42T7DHfckvK+ocbNNEHCTRKGmsVSQqUe9u0Cq08ZmXBvuQ5B/zBHvCtgDNCZn/2BedS4sQclNEHMTqAGnLdPwOH9Q4usX2Bbso3rXjD5/tC/6gbcEVOCOPDO3Y+E7TcWuEiOPollZZ0PGomqeUjIp39ejocb5gNxSS/qlcY4kn2a2m01B1FnGQqGdKP3KoumqF7Qt3Qbye4Jf4gv/MvrBKno0le9qb4B8yGcu6ilh11YqWDWqYGzYm3usZO5pmXV+wg7bFZE3Egh2i2Xh4bMxYeZm6iTgoIufb0NywMfGuHdv0lv4mCOsiqkQTbGt7YtNZpuJbGxHHBeZ8G5YbNiZeX7IVnuAvFT+78QO0ucKX7G5f8i964yOXe2LkfF9yvsDrOP1NW7ArPMFvyl5LGzRKyT+zF+jnhKk410HEQZE53wblhg2Kd+TThT4y9w4prKbcK+3amv/57YnO7yz2HvQ381/39TF2Qn8zyc2e5KNFXQM9UtMBClPxDh0WcSk53wbkho2JN9tmWIxwf0rCohNDS+jDtYuKSPJrF32fXSNn0PV4kk0U9EV0c5NFHJSZ861xbtiIeOkYnif4bYYH+bQn2Nq14/x3dfqSLZotLp4bdN6THrk9wdeZPlDhSf4tU0cYQ9dEXGbOt6a5YWPi9SUfNjcz8S4N7HVy5Ffy9KcIAc9Ai1DZ43t27NDYTPydpok4sJHzrVlu2Ih4adugqZmXfhv6kntrxOY3D9KnIgU8w2072en0dNDvs5GZuGWI0AERW8v5up4bDuLoMZNWJ55k/2hIvE/4snOBiT6VIeAZvAn+3qz6h5mZ2EifCLrHdK8rOQZt5nzdzQ2rCapwYHKjvS/Y1UYelwX7LG34MNiv0gRMrB4dPcaX/HMmtoi2JftLU/1K0/SIzAGzSr7TVcj5upQbDpLov/uWj8YEQniy88eDplk8wZ8cEh3jq5BlC3gGT/LzPMGeGjAmB6hskMl+pWl6NI0BGgv2x2MFcr5O5Ibj6EX6LUTeTKavi3ZY0YaEAQfqPXdu33RSqwBsCXimbhctSg0Um17xvbea7luapsdlv497Y6PZOd+q5oaDWCmqsbsv3VeIOGg/ryfYDwcboLzQyh42BTyDJ/iNA4p4Cz2aF9G3fem+k/qGe6rROd8q5YaDWE2TA5xS6rQir8UX/J8Hejw0+BuvygI2sSPNk/xLRfZPKXUajRkaO43M+VYhN0x1dMMkGp7sds8u+jpoD2/utIng3bZgf9oqgaoImMiqjuRc3MpOMRk+ing4aOzQGOqPpWblfK3mhmP1oErUe8rof3YYn7Yz5hJvNguZr/HrgIDnHOzId1BCsGdoj3YZ/VSJeg+NqcblfMvODZvO5S4FX/Iv5/5NJ/hfl9rXigm436dPDvDT46Yy+xoYzCE7kfMtLzdsPpe7FKi+E5WIyTkAP98qmSoKeJCFLXoEXzvBS3XwS03kkF3K+RaZGy4ql7vkrZKSdXKK999bFqiqgLO+9c4t5/k9PFL2F/egOWSncr6F5IYLzOXqLMLkfOx7cvXuB19no8+VFvAedmLuzR6ic2nLEqlmDtnJnK+p3HDRuVy9gwpZ0XLNwcYSf5wts9XvKgt4dsdWnpVpwbfZmIV1c8hO53wHyQ2XlctdKkOCfyTn495nbfa76gIeqPDBROfDrQqgFsohu5zzzZMbLjOXq4Mv2SM5BtlPitpBVCcB96p18m05ZuEftCrE5Lwcci1yvlq54RJzuTpktaH0Z95D7fHO79nuuwsCJtqSXZhnY8yQ4MW72OfMIdcm5+s65BKoLWDJfV+y5b5gf+NLtpJO1awRG3/NZD1kVwVMMaBYZAblkq3sx2h5u1emR/cpZ32ZfQeOcfv2h07Rrf3kCR57gosFrDif9AS/z5f8a71zxGw5eSQNP7Pl2LoImHarZb5PvS8xOiv9NV/yDXTtrxZPihnFTlPA03SPTPcf1ISlVHU8zECczDGTzLz2JU/yMU+y+33JhqjKhzfO/io7czzOlvmSnUOG2ksVu0kB02feMT5yataHcbaM+tTrG1UiYUO+ZA9kfR+gBnau2JW8uw04RGaTqffoXJ4hd6+Y3LO+5JIWdHqizwrqDVPVSCo450k2unif2Wi/ON0ds6+X7P7+UUmZfYbJwnWLf6Honlp6zPY4ARXEE/xc/RlksCoUaPSF0tmjG4f2zoffYXu8gIqRp0hdfxaEEAeKAXsgx6xtfSUdVAx6LNUceDuzg+sQ8EBfYJ7kn9J2gBB8k+3xAioEmVHrrz6zv6PV1/5KK2bhvPvG++bnmq+dNm0gDhyml6PUEu+hmeJrt4+xtxmrj9yoxrZT7CiG5Puku7FjSPKLbY8bUBF8wb6iNfgE3zb39den6ZFZDlTyz/uS3Ul+uGVYjLrSslgItjWLTS9Gyylm8+7BjirVzQIOoXvyyBN8SZvWV0v2y2RQlnn3Uo5XsLsoDeJJ9vNCbUjLboIdzK6Jrk2wu3r57JHL6dopBku6B5L/i6aARwe+8cB9MoMyzbynCaNq2tQ/NPHQaT1PX7aCNkn4kq0i3yHaxURi8CXf5Qu+17Qz4NIaS/qfvavflw39DRyrZjabUN/pGky4SwxN8D/RvAdTpozRgMP0fsNqDZwDdDi97H6u23b/8SSWXpmfzgV0vI4K5vUa+8SQ4Ff5orN+8dmys57+ti3Zx2deTxUg6T3pvekz6LPsHPjX2xizLqeLI6gRvcGr9eg21qooVTzMoIMn2LjmU8Jy230Gzu1/Zne3KorrAvYF/y/Np6FrbPcZWCbbF6z3+/CLrYriuoA9wf5J614I/k3bfQaW6S8YLf1bf3zk8lZFcV3AbcGu0JuB2b22+wwsQ2ZaOoOGqkm0KorrAh6aGHmf5iP0Ztt9BpahWlY6g4ZWalsVxXkBy4d/Q3MGfsJ2n4FldH2P1uzYeGarorguYEoLaQr4Kdt9BpbRNey+fWzLya2K4rqAadeWzr3wBd9ru8/AMrqFxssuVNckAd+6897XaAq4a7vPwDIQcHWAgIE2eISuDniEBtpgEas6YBELaIM0UnVAGglog40c1QEbOYA22EpZHTzBr9TMA99ru8/AMr5k39ZKXeAwQ4UOM7BvFNcb4ARtyT6jJ2AcJ6zKcUIfNitA90A/FV+ratRc38ixgEncq32ZLrfdZ2AZKmmq97uLH7hz+6aTWhXEZQHTFlXtQn+iV9oXNBgqjEYF0nQGzpDgH2lVEJcF7I3zj2p+kU6hqB3I8CX7keaj21erGDqXBdz3FNa4B3ApBDkLu88/hzpb2L3nPr+SnB7Ilb7sgw9VFDDFgGLRc79gK/sxekVhd92CdrRi3QIgG/i9Eq06g+fQTEnTRaxVpsn/xxP8vmyGydzr2XJys1+qabcLAiZ/I7qm/pfY1f3ZdEPfN2p6MWsV+qeutQoWsMA8czOWaA6gvx/U3IwsRzKX+8ymlA31HA16RdP9cbbMl+wcf4y9aaliNylg+sw7xkdOzfowzpZRn3p9IxvWrMD7A1nfB7CQmTE38wT7B83YJ18fYydgCINZPMkf1RyAu0q1F+25RzzrSy7JCrXvTTxMzRN8HVXX9CQbXVQ0ko1mlTgFv2P29ZLd7wn2w+y96TM0nSoGayOf1v4ShL0omI8v+Rf0Bx8MvgcXMAy+gQHWjLN36c+K7KnyZqp6Nk929uQQ/TkY9GBgl0Jf8Po4DNpq+ps3tmLoAkP7orOFmEnrInC05YqdYFdj+ILDcvv2h07RtfL0BI/19/CiUcw8ob3yn7R3PvwGDF/wqniCf09XYG3B12U50J77/J30mDdIeqVuLYuFYFuz2PRitLzd+3fN92LfxdAFC+LLzgf1Byg75Av2/sMVaSOXevJTynK8gt2VudiTm73ub78qN8EOZtdE1ybYXb189sjldO0Ug/lx8Sb4e/U3bmSf84oYA/AKyHNHW8SSj60eHT1mqeEkV3sy0yaXe1+yFbRJwpdslSfY2n6VkMeyXLPge3Uf6800lvQ/e1e/Lxv6GzhWzWw2ob7TNdC16Fz3AjvXForvoxiqoJCtlXPa54oK8bpt9x9PYiFvJl92Luj38bJeY58YEvwqX3TWLz6LddbT37Yl+/jM63tnojsX0HvTZ9BnFXUd3jj72zyxHZL84qL6BGqIJ/lonlmLHhtt9bmKhxnmMjQx8tu6hfSz2Vewx9M0PcJWv4GD+KJzaZ6Zggy3/D3sRDt9rq6AqQiCbg3uOV+MK2z0GTiOL9jGnAPuuzZmjKoKmGLhCX5Pzp8lHLMvyEV2RC7nxn5P8BvLDntVBUyVPHPFMHvcxrZJMAC+YDfnnDloJl7ZdAF7kn9qgPitKrOvoIZk51Ul35M/PzryZ00VsD/B/jxvvtuT7OkiV8NBg6A0S66NB/3HwCHJP9Y0AZN486w4935+UKxRMhYYxJf8y3kfBWlAepJf2xQBZ5tSBthp5gl+U9F9BA2DdlnlqNoxf2DeWOSKqm0B07XlXbCaE6PNOju7AFgy3q6RMzzJnx9kgJJ9SFGF4W0KePXuB1/XL9GTX7ySvbhmx8Yzi+gfABme4JcMehCBNnvQrqS6CLhXgC/vJo3ZmfcAtksCB1Ijs7NN7El+nc4BiKoJOPtZke1t1j3X+8pG+7NN9QsAM2JZmpAn2hPsItcE3Dfj/omJGFCJXhN9AkALT/JvGRExrVILtva2nez0qgu4tw7A/jVvWu0w/YHHL7ADmWv5gn3HzCzUf6wW/Lb2xKazqiZgcnH0BFuTN7d7+C8u/m/zLVYAKN/d0NBMPKdN9wqvdy7QSTuZFjB9dluyC3szLj9g9BoF+wbECyoDLUgZFvHMrPw07cf2dvC3L6EP1y7+fotvKFk7tukt/evZVcQ10fUYCzwApmgLdkWh5W8E253Zokh+GRliv+Lzs/I8C78H/c3hvKFoIS37opB81Njv2/lfHjSLC/ZJjDhQWfo2mi8UJuI5YiBLTk+w/8yEJ/iV9LjrSzby6q9jI9kjseBXkj0nndHNSuKWUWBP8L3I8wInyFZqcxTGq2sj47QZO1YAnCCrvkiLSnUqH6sv3EOeZLea3KwCQPlHEWkhqmnilXyPJzp/iOEGalEUoDcbl+m7a6uxhGZdGHCD2kGpoL4xd11nXdbe+fA7bMcZgFahZ2ZF51JP8B/XSLijKP0KGgflXj3JttgWYP7GHqHjlSj7ChqNJ0c+4Eu+3o4HkrZoE6p7DaMxAOZBu6voXGwlc8iC7aDtleShjBsHwCLQYhCtXPfEPPiB+VwzreCbPMmvR3F1AAaAUjK0DTGrjElG2UWko+g9yZhc8i9RSVfUZAagIOgYHm1NJKF5gl/jC/5NT/D7aFHJF3wbHXqg/di9sj2ZPckL2X8TfBvN6Nnf9l5zDW22oPfC0T4AAAAAAAAAAAAAAAAAAAAAAAAANI4wjm4JkyitZYujW2zHF4BCSdP0yDCJ/sO62Ay3II7Wp2l6FIYPqD1pmh4bxOqRGol3a5qmx9uOKwClMZlOvj5M1ITz4k3U7iAN3oihAxrH1NTUWWEcPWdbhLlbHD0/2e2ebTuOAFhDJeq8IFahczNvrKYmk+h8DB3QeFRXXRLE6oBD4j24v6subfyNA2CGIFErnRFwolbizgHgYo4YuV4A3MwRI9cLgKM5YuR6AXA0R4xcLwCu5oiR6wXAzRwxcr0AOJojRq4XAIdzxMj1AuBqjhi5XgDczBEj1wuAozli5HoBcDRHjFwvAK7miJHrBcDNHDFyvQA4miNGrhcAh3PEyPUC4GqOGLleANzMESPXC4CjOWLkegFwNEeMXC8AruaIkesFwM0cMXK9ADiaI0auFwBHoTwvcr0AAAAAAAAAAAAAAAAAAAAAAABAyxn+D+XrLU0zQuMTAAAAAElFTkSuQmCC";

const DIVISIONS = [
  { label: "Professional", color: "#e3b45a" },
  { label: "Manpower", color: "#ff9a7c" },
  { label: "Hospitality", color: "#6bd6e8" },
];

function clamp(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Dynamic OpenGraph / Twitter card: /og?title=...&subtitle=...&locale=en|id
 * Rendered on demand with the parent brand palette (no external assets).
 */
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const isId = searchParams.get("locale") === "id";
  const title = clamp(searchParams.get("title") ?? "Sigma Talenta", 80);
  const subtitle = clamp(
    searchParams.get("subtitle") ??
      (isId
        ? "Satu perusahaan. Tiga divisi spesialis."
        : "One company. Three specialist divisions."),
    150,
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0b1f1a 0%, #12332c 55%, #14453a 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* OG images render through Satori, which needs a plain img element. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_EMBLEM}
            width={92}
            height={92}
            alt=""
            style={{ display: "block" }}
          />
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 34, letterSpacing: 1 }}>
            <span style={{ fontWeight: 700 }}>SIGMA</span>
            <span style={{ fontWeight: 400, color: "#9fd8c0", marginLeft: 12 }}>
              TALENTA
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 46 ? 64 : 78,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.35,
              color: "#b9d6c9",
              maxWidth: 960,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: "#9fd8c0",
            borderTop: "2px solid rgba(159, 216, 192, 0.25)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 1.5 }}>
            {DIVISIONS.map((division, index) => (
              <div key={division.label} style={{ display: "flex", alignItems: "center" }}>
                {index > 0 && (
                  <span style={{ color: "rgba(159, 216, 192, 0.45)", margin: "0 12px" }}>
                    ·
                  </span>
                )}
                <span style={{ color: division.color, textTransform: "uppercase" }}>
                  {division.label}
                </span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 24 }}>sigma-talenta.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
