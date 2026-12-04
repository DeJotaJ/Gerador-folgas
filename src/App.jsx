import './App.css'
import './index.css'
import { useEffect, useState } from 'react'
import SplashScreen from './components/SplashScreen';
import { Analytics } from "@vercel/analytics/react"

function calcularFolgas(dataBaseISO) {
  if (!dataBaseISO) return [];

  const [ano, mes, dia] = dataBaseISO.split("-").map(Number);

  // Recupera a data original da escala
  const dataBase = new Date(ano, mes - 1, dia);

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();

  // Primeira folga: 3 dias após a segunda data informada
  let inicio = new Date(dataBase);
  inicio.setDate(inicio.getDate() + 3);

  // Primeiro dia do mês atual
  const primeiroDiaMesAtual = new Date(
    anoAtual,
    hoje.getMonth(),
    1
  );

  // Avança no ciclo de 4 dias até chegar ao mês atual
  while (inicio < primeiroDiaMesAtual) {
    inicio.setDate(inicio.getDate() + 4);
  }

  const pares = [];

  // Gera as folgas até o final do ano atual
  while (inicio.getFullYear() === anoAtual) {
    const fim = new Date(inicio);
    fim.setDate(fim.getDate() + 1);

    pares.push(
      `${String(inicio.getDate()).padStart(2, "0")}/${String(
        inicio.getMonth() + 1
      ).padStart(2, "0")} - ${String(fim.getDate()).padStart(2, "0")}/${String(
        fim.getMonth() + 1
      ).padStart(2, "0")}`
    );

    inicio.setDate(inicio.getDate() + 4);
  }

  return pares;
}

export default function App() {

  const [dia1, setDia1] = useState(() =>
    localStorage.getItem("dia1") || ""
  );

  const [dia2, setDia2] = useState(() =>
    localStorage.getItem("dia2") || ""
  );

  const [resultado, setResultado] = useState(() => {
    const dataBase = localStorage.getItem("dataBaseFolgas");

    return dataBase ? calcularFolgas(dataBase) : [];
  });

  function gerarDatas() {
    if (!dia1 || !dia2) return;

    const [d1, m1] = dia1.split("/").map(Number);
    const [d2, m2] = dia2.split("/").map(Number);

    const anoAtual = new Date().getFullYear();

    const data1 = new Date(anoAtual, m1 - 1, d1);
    const data2 = new Date(anoAtual, m2 - 1, d2);

    // Validação das datas
    const data1Valida =
      data1.getDate() === d1 &&
      data1.getMonth() === m1 - 1;

    const data2Valida =
      data2.getDate() === d2 &&
      data2.getMonth() === m2 - 1;

    if (!data1Valida || !data2Valida) {
      alert("Informe datas válidas.");
      return;
    }

    const diffEmDias =
      (data2 - data1) / (1000 * 60 * 60 * 24);

    if (diffEmDias !== 1) {
      alert("Os dias precisam ser seguidos. Ex: 31/05 e 01/06");
      return;
    }

    // Salva a segunda data como referência da escala
    const dataBaseISO = [
      anoAtual,
      String(m2).padStart(2, "0"),
      String(d2).padStart(2, "0")
    ].join("-");

    // Calcula as folgas
    const pares = calcularFolgas(dataBaseISO);

    setResultado(pares);

    // Salva os dados
    localStorage.setItem("dataBaseFolgas", dataBaseISO);
    localStorage.setItem("folgas", JSON.stringify(pares));
    localStorage.setItem("dia1", dia1);
    localStorage.setItem("dia2", dia2);
  }

  function limparDados() {
    localStorage.removeItem("folgas");
    localStorage.removeItem("dia1");
    localStorage.removeItem("dia2");
    localStorage.removeItem("anoFolgas");
    localStorage.removeItem("dataBaseFolgas");

    setResultado([]);
    setDia1("");
    setDia2("");
  }

  const nomesMeses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  const folgasPorMes = resultado.reduce((acc, folga) => {
    const dataInicial = folga.split(" - ")[0];
    const [, mes] = dataInicial.split("/");

    if (!acc.has(mes)) {
      acc.set(mes, []);
    }

    acc.get(mes).push(folga);

    return acc;
  }, new Map());

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timeout);
  }, []);

  return (

    <>
        {!loading && 
            <div className='w-full min-h-screen py-8 flex justify-center bg-[#BB3BEE] overflow-x-hidden'>
              <div className="bg-[#BB3BEE] rounded-xl p-8 w-full max-w-lg overflow-x-hidden">
                <h1 className="text-2xl uppercase text-white font-bold mb-8 text-center">
                  Gerador de Folgas
                </h1>

                <div className="grid grid-cols-2 gap-16 space-between mb-4">
                  <input
                    type="text"
                    placeholder="01/06"
                    value={dia1}
                    onChange={(e) => setDia1(e.target.value)}
                    className="border border-white bg-white text-center rounded-xl p-1.5 text-[#BB3BEE] text-lg font-medium focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />

                  <input
                    type="text"
                    placeholder="02/06"
                    value={dia2}
                    onChange={(e) => setDia2(e.target.value)}
                    className="border border-white bg-white text-center rounded-xl p-1.5 text-[#BB3BEE] text-lg font-medium focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>

                <button
                  onClick={gerarDatas}
                  className="w-full my-1 border-2 bg-white text-[#BB3BEE] uppercase rounded-xl py-2.5 font-medium hover:bg-[#BB3BEE] hover:text-white hover:border-2 border-white transition"
                  >
                  Gerar Datas
                </button>
                

                {resultado.length > 0 && (
                  <div className="mt-4 space-y-4">

                    <h2 className="font-bold text-white text-center text-xl uppercase">
                      Suas Folgas
                    </h2>

                    {Array.from(folgasPorMes.entries()).map(([mes, folgas]) => (
                      <div
                      key={mes}
                      className="bg-white backdrop-blur-sm shadow shadow-black/50 rounded-2xl p-4"
                      >
                          <div className="flex items-center justify-center gap-2 mb-4">
                            <div className="h-8 w-1 rounded-full bg-white/0" />

                            <h3 className="text-xl font-bold text-purple-500">
                              {nomesMeses[Number(mes) - 1]}
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            {folgas.map((folga, index) => (
                              <div
                              key={index}
                              className="bg-purple-500 rounded-xl py-2.5 px-4 text-center font-bold text-white hover:shadow shadow-black/75"
                              >
                                {folga}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
                <button
                  onClick={limparDados}
                  className="w-full my-2 border-2 bg-white text-[#BB3BEE] uppercase rounded-xl py-2.5 font-medium hover:bg-[#BB3BEE] hover:text-white hover:border-2 border-white transition"
                  >
                  Limpar Dados
                </button>
              </div>
            </div>
        }
      <Analytics/>
    </>
  )
}
