export interface SampleCompany {
  id: string;
  name: string;
  segment: string;
  description: string;
  xmls: string[];
}

export const SAMPLE_COMPANIES: SampleCompany[] = [
  {
    id: 'farmacia_goiania',
    name: 'Drogaria Cerrado Farma Ltda (GO)',
    segment: 'Farmácia & Perfumaria · Monofásico + ICMS-ST',
    description: 'NF-e de varejo farmacêutico com medicamentos (NCM 3004), cosméticos (NCM 3304/3305) e itens normais.',
    xmls: [
      `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe52261012345678000195550010000012451123456780" versao="4.00">
      <ide>
        <cUF>52</cUF>
        <mod>55</mod>
        <serie>1</serie>
        <nNF>1245</nNF>
        <dhEmi>2026-10-14T10:25:00-03:00</dhEmi>
      </ide>
      <emit>
        <CNPJ>12345678000195</CNPJ>
        <xNome>DROGARIA CERRADO FARMA LTDA</xNome>
        <xFant>CERRADO FARMA</xFant>
        <enderEmit><xMun>Goiânia</xMun><UF>GO</UF></enderEmit>
      </emit>
      <dest>
        <CPF>12345678901</CPF>
        <xNome>CONSUMIDOR FINAL GOIANIA</xNome>
      </dest>
      <det nItem="1">
        <prod>
          <cProd>MED-001</cProd>
          <cEAN>7891234567890</cEAN>
          <xProd>DIPIRONA MONOIDRATADA 500MG C/ 20 COMP</xProd>
          <NCM>30049099</NCM>
          <CFOP>5405</CFOP>
          <uCom>CX</uCom>
          <qCom>120.00</qCom>
          <vUnCom>18.50</vUnCom>
          <vProd>2220.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMSSN500><CSOSN>500</CSOSN><vICMSSTRet>342.10</vICMSSTRet></ICMSSN500></ICMS>
          <PIS><PISNT><CST>04</CST></PISNT></PIS>
          <COFINS><COFINSNT><CST>04</CST></COFINSNT></COFINS>
        </imposto>
      </det>
      <det nItem="2">
        <prod>
          <cProd>COS-014</cProd>
          <cEAN>7899876543210</cEAN>
          <xProd>PROTETOR SOLAR FPS 60 DERMATOLOGICO 200ML</xProd>
          <NCM>33049990</NCM>
          <CFOP>5405</CFOP>
          <uCom>UN</uCom>
          <qCom>45.00</qCom>
          <vUnCom>68.00</vUnCom>
          <vProd>3060.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMSSN500><CSOSN>500</CSOSN><vICMSSTRet>418.40</vICMSSTRet></ICMSSN500></ICMS>
          <PIS><PISAliq><CST>01</CST></PISAliq></PIS>
          <COFINS><COFINSAliq><CST>01</CST></COFINSAliq></COFINS>
        </imposto>
      </det>
      <det nItem="3">
        <prod>
          <cProd>CONV-099</cProd>
          <cEAN>SEM GTIN</cEAN>
          <xProd>TERMOMETRO DIGITAL CLINICO INFRACOM</xProd>
          <NCM>90251990</NCM>
          <CFOP>5102</CFOP>
          <uCom>UN</uCom>
          <qCom>30.00</qCom>
          <vUnCom>42.00</vUnCom>
          <vProd>1260.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMSSN102><CSOSN>102</CSOSN></ICMSSN102></ICMS>
          <PIS><PISOutr><CST>49</CST></PISOutr></PIS>
          <COFINS><COFINSOutr><CST>49</CST></COFINSOutr></COFINS>
        </imposto>
      </det>
      <total>
        <ICMSTot><vProd>6540.00</vProd><vNF>6540.00</vNF></ICMSTot>
      </total>
    </infNFe>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <chNFe>52261012345678000195550010000012451123456780</chNFe>
      <dhRecbto>2026-10-14T10:25:12-03:00</dhRecbto>
      <nProt>152260004891234</nProt>
      <digVal>aG89S2xK9mN1pQ4rT7vW==</digVal>
      <cStat>100</cStat>
      <xMotivo>Autorizado o uso da NF-e</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>`,
    ],
  },
  {
    id: 'agro_insumos_mt',
    name: 'Cerrado Agro Insumos Ltda (MT)',
    segment: 'Agronegócio · LC 224/2025 + Cesta Básica',
    description: 'NF-e com adubo NPK (NCM 3105), defensivo agrícola (NCM 3808) e arroz cesta básica (NCM 1006).',
    xmls: [
      `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe51261098765432000188550010000048101887766554" versao="4.00">
      <ide>
        <cUF>51</cUF>
        <mod>55</mod>
        <serie>1</serie>
        <nNF>4810</nNF>
        <dhEmi>2026-10-16T14:10:00-04:00</dhEmi>
      </ide>
      <emit>
        <CNPJ>98765432000188</CNPJ>
        <xNome>CERRADO AGRO INSUMOS LTDA</xNome>
        <xFant>CERRADO AGRO MT</xFant>
        <enderEmit><xMun>Sorriso</xMun><UF>MT</UF></enderEmit>
      </emit>
      <dest>
        <CNPJ>44556677000122</CNPJ>
        <xNome>FAZENDA BOA ESPERANCA AGROPECUARIA S/A</xNome>
      </dest>
      <det nItem="1">
        <prod>
          <cProd>FERT-NPK</cProd>
          <cEAN>SEM GTIN</cEAN>
          <xProd>FERTILIZANTE MINERAL MISTO NPK 04-14-08 BIG BAG</xProd>
          <NCM>31052000</NCM>
          <CFOP>5102</CFOP>
          <uCom>TON</uCom>
          <qCom>25.00</qCom>
          <vUnCom>2800.00</vUnCom>
          <vProd>70000.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMS40><CST>40</CST></ICMS40></ICMS>
          <PIS><PISNT><CST>06</CST></PISNT></PIS>
          <COFINS><COFINSNT><CST>06</CST></COFINSNT></COFINS>
        </imposto>
      </det>
      <det nItem="2">
        <prod>
          <cProd>DEF-088</cProd>
          <cEAN>SEM GTIN</cEAN>
          <xProd>HERBICIDA GLIFOSATO CONCENTRADO GALAO 20L</xProd>
          <NCM>38089329</NCM>
          <CFOP>5102</CFOP>
          <uCom>GL</uCom>
          <qCom>40.00</qCom>
          <vUnCom>450.00</vUnCom>
          <vProd>18000.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMS40><CST>40</CST></ICMS40></ICMS>
          <PIS><PISNT><CST>06</CST></PISNT></PIS>
          <COFINS><COFINSNT><CST>06</CST></COFINSNT></COFINS>
        </imposto>
      </det>
      <det nItem="3">
        <prod>
          <cProd>ARR-005</cProd>
          <cEAN>7890001122334</cEAN>
          <xProd>ARROZ BRANCO TIPO 1 FARDO 30KG</xProd>
          <NCM>10063021</NCM>
          <CFOP>5102</CFOP>
          <uCom>FD</uCom>
          <qCom>50.00</qCom>
          <vUnCom>145.00</vUnCom>
          <vProd>7250.00</vProd>
        </prod>
        <imposto>
          <ICMS><ICMS20><CST>20</CST></ICMS20></ICMS>
          <PIS><PISNT><CST>06</CST></PISNT></PIS>
          <COFINS><COFINSNT><CST>06</CST></COFINSNT></COFINS>
        </imposto>
      </det>
      <total>
        <ICMSTot><vProd>95250.00</vProd><vNF>95250.00</vNF></ICMSTot>
      </total>
    </infNFe>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <chNFe>51261098765432000188550010000048101887766554</chNFe>
      <dhRecbto>2026-10-16T14:10:09-04:00</dhRecbto>
      <nProt>151260009912345</nProt>
      <digVal>bH90T3yL0nO2qR5sU8wX==</digVal>
      <cStat>100</cStat>
      <xMotivo>Autorizado o uso da NF-e</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>`,
    ],
  },
];
