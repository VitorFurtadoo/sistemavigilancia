// Sistema de Vigilância Socioassistencial - SUAS Paragominas
// JavaScript para gerenciamento de dados e interações

class SuasSystem {
    constructor() {
        this.dados = JSON.parse(localStorage.getItem('suasDados')) || [];
        this.posts = JSON.parse(localStorage.getItem('suasPosts')) || [];
        this.users = JSON.parse(localStorage.getItem('suasUsers')) || [];
        this.boletins = JSON.parse(localStorage.getItem('suasBoletins')) || [];
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupForm();
        this.setupSearch();
        this.loadDados();
        this.updateStats();
        this.setupCharts();
        this.setCurrentDate();
        this.setupBlog();
        this.setupUnitsFilter();
        this.setupUserIndicator();
        this.setupUserManagement();
        this.setupBoletimMensal();
    }

    // Configurar navegação entre seções
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                this.showSection(target);
            });
        });
    }

    // Mostrar seção específica
    showSection(sectionId) {
        // Remover classe active de todas as seções
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Remover classe active de todos os nav-links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Adicionar classe active na seção selecionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Adicionar classe active no nav-link correspondente
        const targetLink = document.querySelector(`a[href="#${sectionId}"]`);
        if (targetLink) {
            targetLink.classList.add('active');
        }

        // Atualizar gráficos se for a seção de relatórios
        if (sectionId === 'relatorios') {
            setTimeout(() => this.updateCharts(), 100);
        }
    }

    // Configurar formulário
    setupForm() {
        const form = document.getElementById('boletim-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.salvarBoletim();
            });
        }

        // Máscara para CPF
        const cpfInput = document.getElementById('cpf');
        if (cpfInput) {
            cpfInput.addEventListener('input', this.formatCPF);
        }
    }

    // Configurar busca
    setupSearch() {
        const searchInput = document.getElementById('search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filtrarDados(e.target.value);
            });
        }
    }

    // Definir data atual no formulário
    setCurrentDate() {
        const dataInput = document.getElementById('data');
        if (dataInput) {
            const hoje = new Date().toISOString().split('T')[0];
            dataInput.value = hoje;
        }
    }

    // Formatar CPF
    formatCPF(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        }
        e.target.value = value;
    }

    // Salvar boletim
    salvarBoletim() {
        const form = document.getElementById('boletim-form');
        const formData = new FormData(form);
        
        const boletim = {
            id: Date.now(),
            data: formData.get('data'),
            profissional: formData.get('profissional'),
            cras: formData.get('cras'),
            nome: formData.get('nome'),
            cpf: formData.get('cpf'),
            idade: formData.get('idade'),
            sexo: formData.get('sexo'),
            endereco: formData.get('endereco'),
            tipoAtendimento: formData.getAll('tipo_atendimento'),
            vulnerabilidade: formData.getAll('vulnerabilidade'),
            observacoes: formData.get('observacoes'),
            dataRegistro: new Date().toISOString()
        };

        this.dados.push(boletim);
        this.salvarDados();
        this.loadDados();
        this.updateStats();
        
        // Mostrar mensagem de sucesso
        this.showMessage('Boletim salvo com sucesso!', 'success');
        
        // Limpar formulário
        form.reset();
        this.setCurrentDate();
    }

    // Salvar dados no localStorage
    salvarDados() {
        localStorage.setItem('suasDados', JSON.stringify(this.dados));
    }

    // Carregar dados na tabela
    loadDados() {
        const tbody = document.getElementById('dados-tbody');
        const semDados = document.getElementById('sem-dados');
        
        if (!tbody) return;

        if (this.dados.length === 0) {
            tbody.innerHTML = '';
            if (semDados) semDados.style.display = 'block';
            return;
        }

        if (semDados) semDados.style.display = 'none';

        tbody.innerHTML = this.dados.map(item => {
            const tipoAtendimento = Array.isArray(item.tipoAtendimento) 
                ? item.tipoAtendimento.join(', ') 
                : item.tipoAtendimento || '';

            return `
                <tr>
                    <td>${this.formatDate(item.data)}</td>
                    <td>${item.nome}</td>
                    <td>${this.formatCrasName(item.cras)}</td>
                    <td>${item.profissional}</td>
                    <td>${tipoAtendimento}</td>
                    <td>
                        <button class="btn-action btn-view" onclick="suas.visualizarBoletim(${item.id})" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action btn-edit" onclick="suas.editarBoletim(${item.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="suas.excluirBoletim(${item.id})" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Filtrar dados
    filtrarDados(termo) {
        const tbody = document.getElementById('dados-tbody');
        if (!tbody) return;

        const termoBusca = termo.toLowerCase();
        const linhas = tbody.querySelectorAll('tr');

        linhas.forEach(linha => {
            const texto = linha.textContent.toLowerCase();
            linha.style.display = texto.includes(termoBusca) ? '' : 'none';
        });
    }

    // Atualizar estatísticas
    updateStats() {
        const totalUsuarios = document.getElementById('total-usuarios');
        if (totalUsuarios) {
            totalUsuarios.textContent = this.dados.length;
        }
    }

    // Configurar gráficos
    setupCharts() {
        this.charts = {};
        this.updateCharts();
    }

    // Atualizar gráficos
    updateCharts() {
        this.updateChartCras();
        this.updateChartAtendimento();
        this.updateChartVulnerabilidade();
        this.updateChartMes();
    }

    // Gráfico de atendimentos por CRAS
    updateChartCras() {
        const ctx = document.getElementById('chart-cras');
        if (!ctx) return;

        const crasCounts = {};
        this.dados.forEach(item => {
            const cras = this.formatCrasName(item.cras);
            crasCounts[cras] = (crasCounts[cras] || 0) + 1;
        });

        if (this.charts.cras) {
            this.charts.cras.destroy();
        }

        this.charts.cras = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(crasCounts),
                datasets: [{
                    label: 'Atendimentos',
                    data: Object.values(crasCounts),
                    backgroundColor: '#3498db'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    // Gráfico de tipos de atendimento
    updateChartAtendimento() {
        const ctx = document.getElementById('chart-atendimento');
        if (!ctx) return;

        const atendimentoCounts = {};
        this.dados.forEach(item => {
            if (Array.isArray(item.tipoAtendimento)) {
                item.tipoAtendimento.forEach(tipo => {
                    const tipoFormatado = this.formatTipoAtendimento(tipo);
                    atendimentoCounts[tipoFormatado] = (atendimentoCounts[tipoFormatado] || 0) + 1;
                });
            }
        });

        if (this.charts.atendimento) {
            this.charts.atendimento.destroy();
        }

        this.charts.atendimento = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(atendimentoCounts),
                datasets: [{
                    data: Object.values(atendimentoCounts),
                    backgroundColor: ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#34495e']
                }]
            },
            options: {
                responsive: true
            }
        });
    }

    // Gráfico de vulnerabilidades
    updateChartVulnerabilidade() {
        const ctx = document.getElementById('chart-vulnerabilidade');
        if (!ctx) return;

        const vulnerabilidadeCounts = {};
        this.dados.forEach(item => {
            if (Array.isArray(item.vulnerabilidade)) {
                item.vulnerabilidade.forEach(vuln => {
                    const vulnFormatada = this.formatVulnerabilidade(vuln);
                    vulnerabilidadeCounts[vulnFormatada] = (vulnerabilidadeCounts[vulnFormatada] || 0) + 1;
                });
            }
        });

        if (this.charts.vulnerabilidade) {
            this.charts.vulnerabilidade.destroy();
        }

        this.charts.vulnerabilidade = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(vulnerabilidadeCounts),
                datasets: [{
                    data: Object.values(vulnerabilidadeCounts),
                    backgroundColor: ['#e74c3c', '#f39c12', '#3498db', '#2ecc71', '#9b59b6', '#34495e']
                }]
            },
            options: {
                responsive: true
            }
        });
    }

    // Gráfico de atendimentos por mês
    updateChartMes() {
        const ctx = document.getElementById('chart-mes');
        if (!ctx) return;

        const mesCounts = {};
        this.dados.forEach(item => {
            const data = new Date(item.data);
            const mesAno = data.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
            mesCounts[mesAno] = (mesCounts[mesAno] || 0) + 1;
        });

        if (this.charts.mes) {
            this.charts.mes.destroy();
        }

        this.charts.mes = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Object.keys(mesCounts),
                datasets: [{
                    label: 'Atendimentos',
                    data: Object.values(mesCounts),
                    borderColor: '#3498db',
                    fill: false
                }]
            },
            options: {
                responsive: true
            }
        });
    }

    // Formatadores
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }

    formatCrasName(cras) {
        const names = {
            'cras-morada': 'CRAS Morada do Sol',
            'cras-jaderlandia': 'CRAS Jaderlândia',
            'cras-camboata': 'CRAS Camboatã',
            'cras-nagibao': 'CRAS Nagibão',
            'creas': 'CREAS',
            'abrigo-idosos': 'Abrigo de Idosos',
            'abrigo-criancas': 'Abrigo das Crianças'
        };
        return names[cras] || cras;
    }

    formatTipoAtendimento(tipo) {
        const types = {
            'cadastro_unico': 'Cadastro Único',
            'bpc': 'BPC',
            'auxilio_brasil': 'Auxílio Brasil',
            'cras_scfv': 'SCFV',
            'paif': 'PAIF',
            'outros': 'Outros'
        };
        return types[tipo] || tipo;
    }

    formatVulnerabilidade(vuln) {
        const vulns = {
            'violencia_domestica': 'Violência Doméstica',
            'trabalho_infantil': 'Trabalho Infantil',
            'abandono': 'Abandono/Negligência',
            'situacao_rua': 'Situação de Rua',
            'deficiencia': 'Pessoa com Deficiência',
            'idoso': 'Pessoa Idosa'
        };
        return vulns[vuln] || vuln;
    }

    // Ações dos botões
    visualizarBoletim(id) {
        const boletim = this.dados.find(item => item.id === id);
        if (boletim) {
            this.showBoletimModal(boletim);
        }
    }

    editarBoletim(id) {
        const boletim = this.dados.find(item => item.id === id);
        if (boletim) {
            this.fillForm(boletim);
            this.showSection('boletim');
            // Remover o item atual para edição
            this.dados = this.dados.filter(item => item.id !== id);
            this.salvarDados();
        }
    }

    excluirBoletim(id) {
        if (confirm('Tem certeza que deseja excluir este boletim?')) {
            this.dados = this.dados.filter(item => item.id !== id);
            this.salvarDados();
            this.loadDados();
            this.updateStats();
            this.showMessage('Boletim excluído com sucesso!', 'success');
        }
    }

    // Preencher formulário para edição
    fillForm(boletim) {
        document.getElementById('data').value = boletim.data || '';
        document.getElementById('profissional').value = boletim.profissional || '';
        document.getElementById('cras').value = boletim.cras || '';
        document.getElementById('nome').value = boletim.nome || '';
        document.getElementById('cpf').value = boletim.cpf || '';
        document.getElementById('idade').value = boletim.idade || '';
        document.getElementById('sexo').value = boletim.sexo || '';
        document.getElementById('endereco').value = boletim.endereco || '';
        document.getElementById('observacoes').value = boletim.observacoes || '';

        // Marcar checkboxes
        if (Array.isArray(boletim.tipoAtendimento)) {
            boletim.tipoAtendimento.forEach(tipo => {
                const checkbox = document.querySelector(`input[name="tipo_atendimento"][value="${tipo}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }

        if (Array.isArray(boletim.vulnerabilidade)) {
            boletim.vulnerabilidade.forEach(vuln => {
                const checkbox = document.querySelector(`input[name="vulnerabilidade"][value="${vuln}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }

    // Mostrar modal de visualização
    showBoletimModal(boletim) {
        const modalContent = `
            <div class="modal-overlay" onclick="this.remove()">
                <div class="modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>Detalhes do Boletim</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p><strong>Data:</strong> ${this.formatDate(boletim.data)}</p>
                        <p><strong>Profissional:</strong> ${boletim.profissional}</p>
                        <p><strong>CRAS:</strong> ${this.formatCrasName(boletim.cras)}</p>
                        <p><strong>Nome:</strong> ${boletim.nome}</p>
                        <p><strong>CPF:</strong> ${boletim.cpf || 'Não informado'}</p>
                        <p><strong>Idade:</strong> ${boletim.idade || 'Não informada'}</p>
                        <p><strong>Sexo:</strong> ${boletim.sexo || 'Não informado'}</p>
                        <p><strong>Endereço:</strong> ${boletim.endereco || 'Não informado'}</p>
                        <p><strong>Tipos de Atendimento:</strong> ${Array.isArray(boletim.tipoAtendimento) ? boletim.tipoAtendimento.map(t => this.formatTipoAtendimento(t)).join(', ') : 'Nenhum'}</p>
                        <p><strong>Vulnerabilidades:</strong> ${Array.isArray(boletim.vulnerabilidade) ? boletim.vulnerabilidade.map(v => this.formatVulnerabilidade(v)).join(', ') : 'Nenhuma'}</p>
                        <p><strong>Observações:</strong> ${boletim.observacoes || 'Nenhuma'}</p>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalContent);
    }

    // Mostrar mensagem
    showMessage(text, type = 'info') {
        const message = document.createElement('div');
        message.className = `message message-${type}`;
        message.textContent = text;
        document.body.appendChild(message);

        setTimeout(() => {
            message.classList.add('show');
        }, 100);

        setTimeout(() => {
            message.remove();
        }, 3000);
    }

    // Exportar dados
    exportarDados() {
        if (this.dados.length === 0) {
            this.showMessage('Não há dados para exportar', 'warning');
            return;
        }

        const csvContent = this.generateCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `suas_paragominas_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showMessage('Dados exportados com sucesso!', 'success');
    }

    // Gerar CSV
    generateCSV() {
        const headers = ['Data', 'Profissional', 'CRAS', 'Nome', 'CPF', 'Idade', 'Sexo', 'Endereço', 'Tipos de Atendimento', 'Vulnerabilidades', 'Observações'];
        const rows = this.dados.map(item => [
            item.data,
            item.profissional,
            this.formatCrasName(item.cras),
            item.nome,
            item.cpf || '',
            item.idade || '',
            item.sexo || '',
            item.endereco || '',
            Array.isArray(item.tipoAtendimento) ? item.tipoAtendimento.map(t => this.formatTipoAtendimento(t)).join('; ') : '',
            Array.isArray(item.vulnerabilidade) ? item.vulnerabilidade.map(v => this.formatVulnerabilidade(v)).join('; ') : '',
            item.observacoes || ''
        ]);

        return [headers, ...rows].map(row => 
            row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
        ).join('\n');
    }

    // Gerar relatório completo
    gerarRelatorioCompleto() {
        if (this.dados.length === 0) {
            this.showMessage('Não há dados para gerar relatório', 'warning');
            return;
        }

        const relatorio = this.generateRelatorio();
        const blob = new Blob([relatorio], { type: 'text/html;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
        
        this.showMessage('Relatório gerado com sucesso!', 'success');
    }

    // Gerar HTML do relatório
    generateRelatorio() {
        const totalAtendimentos = this.dados.length;
        const crasCounts = {};
        const atendimentoCounts = {};
        const vulnerabilidadeCounts = {};

        this.dados.forEach(item => {
            // Contar CRAS
            const cras = this.formatCrasName(item.cras);
            crasCounts[cras] = (crasCounts[cras] || 0) + 1;

            // Contar tipos de atendimento
            if (Array.isArray(item.tipoAtendimento)) {
                item.tipoAtendimento.forEach(tipo => {
                    const tipoFormatado = this.formatTipoAtendimento(tipo);
                    atendimentoCounts[tipoFormatado] = (atendimentoCounts[tipoFormatado] || 0) + 1;
                });
            }

            // Contar vulnerabilidades
            if (Array.isArray(item.vulnerabilidade)) {
                item.vulnerabilidade.forEach(vuln => {
                    const vulnFormatada = this.formatVulnerabilidade(vuln);
                    vulnerabilidadeCounts[vulnFormatada] = (vulnerabilidadeCounts[vulnFormatada] || 0) + 1;
                });
            }
        });

        return `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Relatório SUAS Paragominas</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    h1, h2 { color: #2c3e50; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .stats { display: flex; gap: 20px; margin: 20px 0; }
                    .stat-card { background: #f8f9fa; padding: 15px; border-radius: 5px; }
                </style>
            </head>
            <body>
                <h1>Relatório de Vigilância Socioassistencial - SUAS Paragominas</h1>
                <p><strong>Data de geração:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
                <p><strong>Total de atendimentos:</strong> ${totalAtendimentos}</p>

                <h2>Resumo por CRAS</h2>
                <table>
                    <tr><th>CRAS</th><th>Atendimentos</th><th>Percentual</th></tr>
                    ${Object.entries(crasCounts).map(([cras, count]) => 
                        `<tr><td>${cras}</td><td>${count}</td><td>${((count/totalAtendimentos)*100).toFixed(1)}%</td></tr>`
                    ).join('')}
                </table>

                <h2>Tipos de Atendimento</h2>
                <table>
                    <tr><th>Tipo</th><th>Quantidade</th></tr>
                    ${Object.entries(atendimentoCounts).map(([tipo, count]) => 
                        `<tr><td>${tipo}</td><td>${count}</td></tr>`
                    ).join('')}
                </table>

                <h2>Situações de Vulnerabilidade</h2>
                <table>
                    <tr><th>Vulnerabilidade</th><th>Quantidade</th></tr>
                    ${Object.entries(vulnerabilidadeCounts).map(([vuln, count]) => 
                        `<tr><td>${vuln}</td><td>${count}</td></tr>`
                    ).join('')}
                </table>
            </body>
            </html>
        `;
    }

    // Funcionalidades do Blog
    setupBlog() {
        this.loadPosts();
        this.setupPostForm();
        this.updateBlogStats();
    }

    setupPostForm() {
        const postForm = document.getElementById('post-form');
        if (postForm) {
            postForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.salvarPost();
            });
        }
    }

    salvarPost() {
        const form = document.getElementById('post-form');
        const formData = new FormData(form);
        
        const post = {
            id: Date.now(),
            title: formData.get('title'),
            content: formData.get('content'),
            unit: formData.get('unit'),
            author: formData.get('author'),
            images: [],
            date: new Date().toISOString(),
            dateFormatted: new Date().toLocaleDateString('pt-BR')
        };

        // Processar imagens
        const imageFiles = formData.getAll('images');
        if (imageFiles && imageFiles.length > 0) {
            Promise.all(imageFiles.map(file => this.fileToBase64(file)))
                .then(images => {
                    post.images = images;
                    this.savePostData(post);
                })
                .catch(error => {
                    console.error('Erro ao processar imagens:', error);
                    this.savePostData(post);
                });
        } else {
            this.savePostData(post);
        }
    }

    savePostData(post) {
        this.posts.unshift(post); // Adiciona no início da array
        this.salvarPosts();
        this.loadPosts();
        this.updateBlogStats();
        this.closeModal('post-modal');
        this.showMessage('Publicação criada com sucesso!', 'success');
        
        // Limpar formulário
        document.getElementById('post-form').reset();
    }

    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve({
                name: file.name,
                data: reader.result,
                type: file.type
            });
            reader.onerror = error => reject(error);
        });
    }

    salvarPosts() {
        localStorage.setItem('suasPosts', JSON.stringify(this.posts));
    }

    loadPosts() {
        const postsContainer = document.getElementById('blog-posts');
        if (!postsContainer) return;

        if (this.posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="empty-posts">
                    <i class="fas fa-file-alt"></i>
                    <h3>Nenhuma publicação ainda</h3>
                    <p>Clique em "Nova Publicação" para criar a primeira postagem</p>
                </div>
            `;
            return;
        }

        postsContainer.innerHTML = this.posts.map(post => this.renderPost(post)).join('');
    }

    renderPost(post) {
        const unitClass = this.getUnitClass(post.unit);
        const unitName = this.getUnitName(post.unit);
        
        const imagesHtml = post.images && post.images.length > 0 
            ? `<div class="blog-post-images">
                ${post.images.map(image => 
                    `<img src="${image.data}" alt="${image.name}" class="blog-post-image" onclick="suas.openImageModal('${image.data}', '${image.name}')">`
                ).join('')}
               </div>`
            : '';

        // Botões de ação (apenas para o autor)
        const currentUser = this.getCurrentUser();
        const canEdit = currentUser && (currentUser === post.author || currentUser === 'admin');
        
        const actionsHtml = canEdit ? `
            <div class="blog-post-actions">
                <button class="btn-action btn-edit" onclick="suas.editarPost(${post.id})" title="Editar Publicação">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action btn-delete" onclick="suas.excluirPost(${post.id})" title="Excluir Publicação">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        ` : '';

        // Seção de comentários
        const commentsHtml = this.renderComments(post);

        // Se for um boletim especial, usar renderização diferente
        if (post.isBoletimPost) {
            return `
                <article class="blog-post boletim-special-post" data-post-id="${post.id}">
                    <header class="blog-post-header">
                        <div class="blog-post-header-content">
                            <h2 class="blog-post-title">${post.title}</h2>
                            <div class="blog-post-meta">
                                <span><i class="fas fa-calendar"></i> ${post.dateFormatted}</span>
                                <span><i class="fas fa-user"></i> ${post.author}</span>
                                <span class="unit-badge boletim-badge">📊 Boletim Oficial</span>
                            </div>
                        </div>
                        ${actionsHtml}
                    </header>
                    <div class="blog-post-content">
                        ${post.content}
                    </div>
                    ${commentsHtml}
                </article>
            `;
        }

        return `
            <article class="blog-post" data-post-id="${post.id}">
                <header class="blog-post-header">
                    <div class="blog-post-header-content">
                        <h2 class="blog-post-title">${post.title}</h2>
                        <div class="blog-post-meta">
                            <span><i class="fas fa-calendar"></i> ${post.dateFormatted}</span>
                            <span><i class="fas fa-user"></i> ${post.author}</span>
                            <span class="unit-badge ${unitClass}">${unitName}</span>
                        </div>
                    </div>
                    ${actionsHtml}
                </header>
                <div class="blog-post-content">
                    <p>${post.content}</p>
                    ${imagesHtml}
                </div>
                ${commentsHtml}
            </article>
        `;
    }

    getUnitClass(unit) {
        if (unit.includes('cras')) return 'cras';
        if (unit === 'creas') return 'creas';
        if (unit.includes('abrigo')) return 'abrigo';
        return 'geral';
    }

    getUnitName(unit) {
        const names = {
            'cras-morada': 'CRAS Morada do Sol',
            'cras-jaderlandia': 'CRAS Jaderlândia',
            'cras-camboata': 'CRAS Camboatã',
            'cras-nagibao': 'CRAS Nagibão',
            'creas': 'CREAS',
            'abrigo-idosos': 'Abrigo de Idosos',
            'abrigo-criancas': 'Abrigo das Crianças',
            'geral': 'Geral'
        };
        return names[unit] || unit;
    }

    updateBlogStats() {
        const publicacoesTotal = document.getElementById('publicacoes-total');
        if (publicacoesTotal) {
            publicacoesTotal.textContent = this.posts.length;
        }

        // Atualizar atendimentos do mês
        const atendimentosMes = document.getElementById('atendimentos-mes');
        if (atendimentosMes) {
            const mesAtual = new Date().getMonth();
            const anoAtual = new Date().getFullYear();
            const atendimentosDoMes = this.dados.filter(item => {
                const dataItem = new Date(item.data);
                return dataItem.getMonth() === mesAtual && dataItem.getFullYear() === anoAtual;
            }).length;
            atendimentosMes.textContent = atendimentosDoMes;
        }
    }

    openImageModal(imageSrc, imageName) {
        const modalHtml = `
            <div class="image-modal" onclick="this.remove()">
                <button class="image-modal-close" onclick="this.parentElement.remove()">&times;</button>
                <img src="${imageSrc}" alt="${imageName}" onclick="event.stopPropagation()">
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // Filtro de unidades
    setupUnitsFilter() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active de todos os botões
                filterButtons.forEach(b => b.classList.remove('active'));
                // Adiciona active ao botão clicado
                e.target.classList.add('active');
                
                const filter = e.target.dataset.filter;
                this.filterUnits(filter);
            });
        });
    }

    filterUnits(filter) {
        const unitCards = document.querySelectorAll('.unit-card');
        
        unitCards.forEach(card => {
            if (filter === 'all') {
                card.style.display = 'block';
            } else {
                const category = card.dataset.category;
                card.style.display = category === filter ? 'block' : 'none';
            }
        });
    }

    // Gerenciamento de usuário
    getCurrentUser() {
        return localStorage.getItem('currentUser') || null;
    }

    setCurrentUser(username) {
        localStorage.setItem('currentUser', username);
        this.loadPosts(); // Recarregar posts para atualizar botões
        this.updateUserIndicator();
        this.addLoginButton();
    }

    // Editar post
    editarPost(id) {
        const post = this.posts.find(p => p.id === id);
        if (!post) return;

        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            this.showMessage('Por favor, identifique-se primeiro', 'warning');
            this.showUserPrompt();
            return;
        }

        if (currentUser !== post.author && currentUser !== 'admin') {
            this.showMessage('Você só pode editar suas próprias publicações', 'error');
            return;
        }

        this.fillPostForm(post);
        this.showEditPostModal(post);
    }

    // Excluir post
    excluirPost(id) {
        const post = this.posts.find(p => p.id === id);
        if (!post) return;

        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            this.showMessage('Por favor, identifique-se primeiro', 'warning');
            this.showUserPrompt();
            return;
        }

        if (currentUser !== post.author && currentUser !== 'admin') {
            this.showMessage('Você só pode excluir suas próprias publicações', 'error');
            return;
        }

        if (confirm(`Tem certeza que deseja excluir a publicação "${post.title}"?`)) {
            this.posts = this.posts.filter(p => p.id !== id);
            this.salvarPosts();
            this.loadPosts();
            this.updateBlogStats();
            this.showMessage('Publicação excluída com sucesso!', 'success');
        }
    }

    // Preencher formulário de post para edição
    fillPostForm(post) {
        document.getElementById('post-title').value = post.title || '';
        document.getElementById('post-unit').value = post.unit || '';
        document.getElementById('post-author').value = post.author || '';
        document.getElementById('post-content').value = post.content || '';
    }

    // Modal de edição de post
    showEditPostModal(post) {
        const modal = document.getElementById('post-modal');
        if (modal) {
            // Alterar título do modal
            const modalTitle = modal.querySelector('.modal-header h3');
            if (modalTitle) {
                modalTitle.textContent = 'Editar Publicação';
            }

            // Alterar botão de submit
            const submitBtn = modal.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Atualizar';
                submitBtn.onclick = () => this.updatePost(post.id);
            }

            modal.style.display = 'flex';
        }
    }

    // Atualizar post existente
    updatePost(id) {
        const form = document.getElementById('post-form');
        const formData = new FormData(form);
        
        const postIndex = this.posts.findIndex(p => p.id === id);
        if (postIndex === -1) return;

        const updatedPost = {
            ...this.posts[postIndex],
            title: formData.get('title'),
            content: formData.get('content'),
            unit: formData.get('unit'),
            author: formData.get('author'),
            lastModified: new Date().toISOString(),
            lastModifiedFormatted: new Date().toLocaleDateString('pt-BR')
        };

        // Processar novas imagens se houver
        const imageFiles = formData.getAll('images');
        if (imageFiles && imageFiles.length > 0 && imageFiles[0].size > 0) {
            Promise.all(imageFiles.map(file => this.fileToBase64(file)))
                .then(newImages => {
                    updatedPost.images = [...(updatedPost.images || []), ...newImages];
                    this.saveUpdatedPost(postIndex, updatedPost);
                })
                .catch(error => {
                    console.error('Erro ao processar imagens:', error);
                    this.saveUpdatedPost(postIndex, updatedPost);
                });
        } else {
            this.saveUpdatedPost(postIndex, updatedPost);
        }
    }

    saveUpdatedPost(index, updatedPost) {
        this.posts[index] = updatedPost;
        this.salvarPosts();
        this.loadPosts();
        this.closeModal('post-modal');
        this.resetPostModal();
        this.showMessage('Publicação atualizada com sucesso!', 'success');
    }

    // Resetar modal para criação
    resetPostModal() {
        const modal = document.getElementById('post-modal');
        if (modal) {
            // Restaurar título
            const modalTitle = modal.querySelector('.modal-header h3');
            if (modalTitle) {
                modalTitle.textContent = 'Nova Publicação';
            }

            // Restaurar botão
            const submitBtn = modal.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Publicar';
                submitBtn.onclick = null;
                submitBtn.type = 'submit';
            }

            // Limpar formulário
            document.getElementById('post-form').reset();
        }
    }

    // Prompt para identificação do usuário
    showUserPrompt() {
        // Se há usuários cadastrados, usar modal de login
        if (this.users.length > 0) {
            this.showLoginModal();
        } else {
            // Se não há usuários, permitir entrada simples
            const username = prompt('Digite seu nome de usuário:');
            if (username && username.trim()) {
                this.setCurrentUser(username.trim());
                this.showMessage(`Bem-vindo(a), ${username.trim()}!`, 'success');
                this.updateUserIndicator();
            }
        }
    }

    // Configurar indicador de usuário
    setupUserIndicator() {
        this.updateUserIndicator();
        
        // Adicionar botão de identificação no header se não houver usuário
        this.addLoginButton();
    }

    updateUserIndicator() {
        const currentUser = this.getCurrentUser();
        let indicator = document.getElementById('user-indicator');
        
        if (currentUser) {
            if (!indicator) {
                indicator = document.createElement('div');
                indicator.id = 'user-indicator';
                indicator.className = 'user-indicator';
                document.body.appendChild(indicator);
            }
            
            indicator.innerHTML = `
                <i class="fas fa-user"></i>
                <span>${currentUser}</span>
                <button onclick="suas.logout()" style="background: none; border: none; color: white; cursor: pointer; margin-left: 0.5rem;" title="Sair">
                    <i class="fas fa-sign-out-alt"></i>
                </button>
            `;
        } else {
            if (indicator) {
                indicator.remove();
            }
        }
    }

    addLoginButton() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            const headerContent = document.querySelector('.header-content');
            if (headerContent && !document.getElementById('login-btn')) {
                const loginBtn = document.createElement('button');
                loginBtn.id = 'login-btn';
                loginBtn.className = 'btn btn-secondary';
                loginBtn.innerHTML = '<i class="fas fa-user"></i> Identificar-se';
                loginBtn.onclick = () => this.showUserPrompt();
                headerContent.appendChild(loginBtn);
            }
        } else {
            const loginBtn = document.getElementById('login-btn');
            if (loginBtn) {
                loginBtn.remove();
            }
        }
    }

    logout() {
        if (confirm('Tem certeza que deseja sair?')) {
            localStorage.removeItem('currentUser');
            this.updateUserIndicator();
            this.addLoginButton();
            this.loadPosts(); // Recarregar posts para remover botões de ação
            this.showMessage('Você saiu com sucesso', 'info');
        }
    }

    // Sistema de comentários
    renderComments(post) {
        const currentUser = this.getCurrentUser();
        const comments = post.comments || [];
        
        const commentFormHtml = currentUser ? `
            <div class="comment-form">
                <textarea class="comment-input" placeholder="Escreva seu comentário..." rows="3"></textarea>
                <div class="comment-actions">
                    <input type="text" class="comment-author-input" value="${currentUser}" readonly>
                    <button class="btn-comment" onclick="suas.adicionarComentario(${post.id}, this)">
                        <i class="fas fa-comment"></i> Comentar
                    </button>
                </div>
            </div>
        ` : `
            <div class="comment-form">
                <p style="text-align: center; color: var(--dark-color); font-style: italic;">
                    <a href="javascript:suas.showUserPrompt()" style="color: var(--secondary-color);">Identifique-se</a> para comentar
                </p>
            </div>
        `;

        const commentsListHtml = comments.length > 0 
            ? comments.map(comment => this.renderComment(comment, post.id)).join('')
            : '<div class="no-comments">Nenhum comentário ainda. Seja o primeiro a comentar!</div>';

        return `
            <div class="blog-comments">
                <div class="comments-header">
                    <h4>Comentários</h4>
                    <span class="comments-count">${comments.length} comentário${comments.length !== 1 ? 's' : ''}</span>
                </div>
                ${commentFormHtml}
                <div class="comments-list">
                    ${commentsListHtml}
                </div>
            </div>
        `;
    }

    renderComment(comment, postId) {
        const currentUser = this.getCurrentUser();
        const canEdit = currentUser && (currentUser === comment.author || currentUser === 'admin');
        
        const actionsHtml = canEdit ? `
            <div class="comment-actions-btn">
                <button class="btn-action btn-edit" onclick="suas.editarComentario(${postId}, ${comment.id})" title="Editar Comentário">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action btn-delete" onclick="suas.excluirComentario(${postId}, ${comment.id})" title="Excluir Comentário">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        ` : '';

        return `
            <div class="comment" data-comment-id="${comment.id}">
                <div class="comment-header">
                    <div class="comment-meta">
                        <span class="comment-author">${comment.author}</span>
                        <span class="comment-date">${comment.dateFormatted}</span>
                    </div>
                    ${actionsHtml}
                </div>
                <div class="comment-content">${comment.content}</div>
            </div>
        `;
    }

    adicionarComentario(postId, button) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            this.showMessage('Por favor, identifique-se primeiro', 'warning');
            this.showUserPrompt();
            return;
        }

        const commentForm = button.closest('.comment-form');
        const textarea = commentForm.querySelector('.comment-input');
        const content = textarea.value.trim();

        if (!content) {
            this.showMessage('Por favor, escreva um comentário', 'warning');
            return;
        }

        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1) return;

        const comment = {
            id: Date.now(),
            content: content,
            author: currentUser,
            date: new Date().toISOString(),
            dateFormatted: new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };

        if (!this.posts[postIndex].comments) {
            this.posts[postIndex].comments = [];
        }

        this.posts[postIndex].comments.push(comment);
        this.salvarPosts();
        this.loadPosts();
        this.showMessage('Comentário adicionado com sucesso!', 'success');
    }

    editarComentario(postId, commentId) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            this.showUserPrompt();
            return;
        }

        const post = this.posts.find(p => p.id === postId);
        if (!post || !post.comments) return;

        const comment = post.comments.find(c => c.id === commentId);
        if (!comment) return;

        if (currentUser !== comment.author && currentUser !== 'admin') {
            this.showMessage('Você só pode editar seus próprios comentários', 'error');
            return;
        }

        const newContent = prompt('Editar comentário:', comment.content);
        if (newContent !== null && newContent.trim() !== '') {
            comment.content = newContent.trim();
            comment.lastModified = new Date().toISOString();
            this.salvarPosts();
            this.loadPosts();
            this.showMessage('Comentário atualizado com sucesso!', 'success');
        }
    }

    excluirComentario(postId, commentId) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            this.showUserPrompt();
            return;
        }

        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1 || !this.posts[postIndex].comments) return;

        const comment = this.posts[postIndex].comments.find(c => c.id === commentId);
        if (!comment) return;

        if (currentUser !== comment.author && currentUser !== 'admin') {
            this.showMessage('Você só pode excluir seus próprios comentários', 'error');
            return;
        }

        if (confirm('Tem certeza que deseja excluir este comentário?')) {
            this.posts[postIndex].comments = this.posts[postIndex].comments.filter(c => c.id !== commentId);
            this.salvarPosts();
            this.loadPosts();
            this.showMessage('Comentário excluído com sucesso!', 'success');
        }
    }

    // Sistema de Gerenciamento de Usuários
    setupUserManagement() {
        this.setupUserTabs();
        this.setupUserForm();
        this.setupUserSearch();
        this.loadUsers();
    }

    setupUserTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.target.dataset.tab;
                this.showUserTab(tabId);
            });
        });
    }

    showUserTab(tabId) {
        // Remove active de todos os botões e conteúdos
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Adiciona active no botão e conteúdo selecionado
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(`tab-${tabId}`).classList.add('active');
    }

    setupUserForm() {
        const userForm = document.getElementById('user-form');
        if (userForm) {
            userForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.salvarUsuario();
            });
        }
    }

    setupUserSearch() {
        const searchInput = document.getElementById('search-users');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filtrarUsuarios(e.target.value);
            });
        }
    }

    salvarUsuario() {
        const form = document.getElementById('user-form');
        const formData = new FormData(form);

        // Validar senhas
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        if (password !== confirmPassword) {
            this.showMessage('As senhas não coincidem', 'error');
            return;
        }

        // Verificar se usuário já existe
        const username = formData.get('username');
        if (this.users.some(user => user.username === username)) {
            this.showMessage('Nome de usuário já existe', 'error');
            return;
        }

        const user = {
            id: Date.now(),
            name: formData.get('name'),
            username: formData.get('username'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            unit: formData.get('unit'),
            role: formData.get('role'),
            password: password, // Em produção, seria hasheada
            permissions: formData.getAll('permissions'),
            status: 'active',
            createdAt: new Date().toISOString(),
            createdAtFormatted: new Date().toLocaleDateString('pt-BR'),
            lastLogin: null
        };

        this.users.push(user);
        this.salvarUsuarios();
        this.loadUsers();
        this.showMessage('Usuário cadastrado com sucesso!', 'success');
        
        // Limpar formulário
        form.reset();
    }

    salvarUsuarios() {
        localStorage.setItem('suasUsers', JSON.stringify(this.users));
    }

    loadUsers() {
        const tbody = document.getElementById('users-tbody');
        const semUsuarios = document.getElementById('sem-usuarios');
        
        if (!tbody) return;

        if (this.users.length === 0) {
            tbody.innerHTML = '';
            if (semUsuarios) semUsuarios.style.display = 'block';
            return;
        }

        if (semUsuarios) semUsuarios.style.display = 'none';

        tbody.innerHTML = this.users.map(user => {
            const unitName = this.getUnitName(user.unit);
            const permissions = user.permissions.map(perm => 
                `<span class="permission-badge">${this.formatPermission(perm)}</span>`
            ).join('');

            return `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.username}</td>
                    <td>${user.email}</td>
                    <td>${unitName}</td>
                    <td>${user.role}</td>
                    <td><span class="user-status ${user.status}">${this.formatStatus(user.status)}</span></td>
                    <td>
                        <button class="btn-action btn-view" onclick="suas.visualizarUsuario(${user.id})" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action btn-edit" onclick="suas.editarUsuario(${user.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action ${user.status === 'active' ? 'btn-warning' : 'btn-success'}" 
                                onclick="suas.toggleStatusUsuario(${user.id})" 
                                title="${user.status === 'active' ? 'Desativar' : 'Ativar'}">
                            <i class="fas fa-${user.status === 'active' ? 'ban' : 'check'}"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="suas.excluirUsuario(${user.id})" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    formatPermission(perm) {
        const perms = {
            'create_posts': 'Criar Posts',
            'edit_posts': 'Editar Posts',
            'delete_posts': 'Excluir Posts',
            'manage_users': 'Gerenciar Usuários',
            'view_reports': 'Ver Relatórios',
            'admin': 'Admin'
        };
        return perms[perm] || perm;
    }

    formatStatus(status) {
        const statuses = {
            'active': 'Ativo',
            'inactive': 'Inativo',
            'pending': 'Pendente'
        };
        return statuses[status] || status;
    }

    filtrarUsuarios(termo) {
        const tbody = document.getElementById('users-tbody');
        if (!tbody) return;

        const termoBusca = termo.toLowerCase();
        const linhas = tbody.querySelectorAll('tr');

        linhas.forEach(linha => {
            const texto = linha.textContent.toLowerCase();
            linha.style.display = texto.includes(termoBusca) ? '' : 'none';
        });
    }

    visualizarUsuario(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            this.showUserModal(user);
        }
    }

    showUserModal(user) {
        const unitName = this.getUnitName(user.unit);
        const permissions = user.permissions.map(perm => this.formatPermission(perm)).join(', ') || 'Nenhuma';

        const modalContent = `
            <div class="modal-overlay" onclick="this.remove()">
                <div class="modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>Detalhes do Usuário</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p><strong>Nome:</strong> ${user.name}</p>
                        <p><strong>Usuário:</strong> ${user.username}</p>
                        <p><strong>E-mail:</strong> ${user.email}</p>
                        <p><strong>Telefone:</strong> ${user.phone || 'Não informado'}</p>
                        <p><strong>Unidade:</strong> ${unitName}</p>
                        <p><strong>Cargo:</strong> ${user.role}</p>
                        <p><strong>Status:</strong> <span class="user-status ${user.status}">${this.formatStatus(user.status)}</span></p>
                        <p><strong>Permissões:</strong> ${permissions}</p>
                        <p><strong>Cadastrado em:</strong> ${user.createdAtFormatted}</p>
                        <p><strong>Último login:</strong> ${user.lastLogin ? new Date(user.lastLogin).toLocaleString('pt-BR') : 'Nunca'}</p>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalContent);
    }

    editarUsuario(id) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            this.fillUserForm(user);
            this.showUserTab('cadastro');
            
            // Remover usuário atual para edição
            this.users = this.users.filter(u => u.id !== id);
            this.salvarUsuarios();
        }
    }

    fillUserForm(user) {
        document.getElementById('user-name').value = user.name || '';
        document.getElementById('user-username').value = user.username || '';
        document.getElementById('user-email').value = user.email || '';
        document.getElementById('user-phone').value = user.phone || '';
        document.getElementById('user-unit').value = user.unit || '';
        document.getElementById('user-role').value = user.role || '';

        // Marcar permissões
        if (Array.isArray(user.permissions)) {
            user.permissions.forEach(perm => {
                const checkbox = document.querySelector(`input[name="permissions"][value="${perm}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }

    toggleStatusUsuario(id) {
        const userIndex = this.users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            const currentStatus = this.users[userIndex].status;
            this.users[userIndex].status = currentStatus === 'active' ? 'inactive' : 'active';
            this.salvarUsuarios();
            this.loadUsers();
            this.showMessage(
                `Usuário ${currentStatus === 'active' ? 'desativado' : 'ativado'} com sucesso!`, 
                'success'
            );
        }
    }

    excluirUsuario(id) {
        const user = this.users.find(u => u.id === id);
        if (user && confirm(`Tem certeza que deseja excluir o usuário "${user.name}"?`)) {
            this.users = this.users.filter(u => u.id !== id);
            this.salvarUsuarios();
            this.loadUsers();
            this.showMessage('Usuário excluído com sucesso!', 'success');
        }
    }

    exportarUsuarios() {
        if (this.users.length === 0) {
            this.showMessage('Não há usuários para exportar', 'warning');
            return;
        }

        const csvContent = this.generateUsersCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `usuarios_suas_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showMessage('Usuários exportados com sucesso!', 'success');
    }

    generateUsersCSV() {
        const headers = ['Nome', 'Usuário', 'E-mail', 'Telefone', 'Unidade', 'Cargo', 'Status', 'Permissões', 'Data Cadastro'];
        const rows = this.users.map(user => [
            user.name,
            user.username,
            user.email,
            user.phone || '',
            this.getUnitName(user.unit),
            user.role,
            this.formatStatus(user.status),
            user.permissions.map(p => this.formatPermission(p)).join('; '),
            user.createdAtFormatted
        ]);

        return [headers, ...rows].map(row => 
            row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
        ).join('\n');
    }

    // Melhorar sistema de autenticação
    authenticateUser(username, password) {
        const user = this.users.find(u => u.username === username && u.password === password);
        if (user && user.status === 'active') {
            user.lastLogin = new Date().toISOString();
            this.salvarUsuarios();
            this.setCurrentUser(username);
            return user;
        }
        return null;
    }

    showLoginModal() {
        const modalContent = `
            <div class="modal-overlay" onclick="this.remove()">
                <div class="modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>Login no Sistema</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="login-form">
                            <div class="form-group">
                                <label for="login-username">Usuário</label>
                                <input type="text" id="login-username" required>
                            </div>
                            <div class="form-group">
                                <label for="login-password">Senha</label>
                                <input type="password" id="login-password" required>
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-sign-in-alt"></i>
                                    Entrar
                                </button>
                                <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalContent);

        // Setup login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;
            
            const user = this.authenticateUser(username, password);
            if (user) {
                this.showMessage(`Bem-vindo(a), ${user.name}!`, 'success');
                document.querySelector('.modal-overlay').remove();
            } else {
                this.showMessage('Usuário ou senha inválidos', 'error');
            }
        });
    }

    // Sistema de Boletim Mensal
    setupBoletimMensal() {
        this.setupBoletimTabs();
        this.setupBoletimForm();
        this.setupBoletimPreview();
        this.setupBoletimSearch();
        this.loadBoletins();
        this.setCurrentMonth();
    }

    setupBoletimTabs() {
        const tabBtns = document.querySelectorAll('.boletim-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.target.dataset.tab;
                this.showBoletimTab(tabId);
            });
        });
    }

    showBoletimTab(tabId) {
        document.querySelectorAll('.boletim-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.boletim-tab-content').forEach(content => content.classList.remove('active'));

        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(`boletim-tab-${tabId}`).classList.add('active');

        if (tabId === 'preview') {
            this.loadPreviewOptions();
        } else if (tabId === 'historico') {
            this.loadHistorico();
        }
    }

    setupBoletimForm() {
        const form = document.getElementById('boletim-mensal-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.salvarBoletimMensal();
            });
        }

        // Auto-cálculo de total de recursos
        const recursoInputs = ['recurso-federal', 'recurso-estadual', 'recurso-municipal'];
        recursoInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => this.calculateTotalRecursos());
            }
        });
    }

    setCurrentMonth() {
        const monthInput = document.getElementById('boletim-month');
        if (monthInput) {
            const now = new Date();
            const currentMonth = now.toISOString().substring(0, 7);
            monthInput.value = currentMonth;
        }
    }

    calculateTotalRecursos() {
        const federal = parseFloat(document.getElementById('recurso-federal').value) || 0;
        const estadual = parseFloat(document.getElementById('recurso-estadual').value) || 0;
        const municipal = parseFloat(document.getElementById('recurso-municipal').value) || 0;
        
        const total = federal + estadual + municipal;
        document.getElementById('total-recursos').value = total.toFixed(2);
    }

    salvarBoletimMensal() {
        const form = document.getElementById('boletim-mensal-form');
        const formData = new FormData(form);
        
        const month = document.getElementById('boletim-month').value;
        if (!month) {
            this.showMessage('Selecione o mês de referência', 'warning');
            return;
        }

        // Verificar se já existe boletim para este mês
        const existingIndex = this.boletins.findIndex(b => b.month === month);
        
        const boletimData = {
            id: existingIndex >= 0 ? this.boletins[existingIndex].id : Date.now(),
            month: month,
            monthFormatted: this.formatMonth(month),
            
            // Benefícios Eventuais
            auxilioFuneral: parseInt(formData.get('auxilioFuneral')) || 0,
            cestaBasica: parseInt(formData.get('cestaBasica')) || 0,
            auxilioNatalidade: parseInt(formData.get('auxilioNatalidade')) || 0,
            emissaoCertidoes: parseInt(formData.get('emissaoCertidoes')) || 0,
            
            // Atendimentos
            familiasAcompanhadas: parseInt(formData.get('familiasAcompanhadas')) || 0,
            atendimentosPaif: parseInt(formData.get('atendimentosPaif')) || 0,
            atendimentosCreas: parseInt(formData.get('atendimentosCreas')) || 0,
            visitasDomiciliares: parseInt(formData.get('visitasDomiciliares')) || 0,
            encaminhamentos: parseInt(formData.get('encaminhamentos')) || 0,
            
            // Cadastro Único
            novasInclusoes: parseInt(formData.get('novasInclusoes')) || 0,
            atualizacoes: parseInt(formData.get('atualizacoes')) || 0,
            bpcConcedido: parseInt(formData.get('bpcConcedido')) || 0,
            bolsaFamilia: parseInt(formData.get('bolsaFamilia')) || 0,
            
            // SCFV
            scfvCriancas: parseInt(formData.get('scfvCriancas')) || 0,
            scfvAdolescentes: parseInt(formData.get('scfvAdolescentes')) || 0,
            scfvAdultos: parseInt(formData.get('scfvAdultos')) || 0,
            scfvIdosos: parseInt(formData.get('scfvIdosos')) || 0,
            
            // Recursos
            
            // Metadata
            createdAt: existingIndex >= 0 ? this.boletins[existingIndex].createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: this.getCurrentUser() || 'Sistema'
        };

        if (existingIndex >= 0) {
            this.boletins[existingIndex] = boletimData;
            this.showMessage('Boletim atualizado com sucesso!', 'success');
        } else {
            this.boletins.push(boletimData);
            this.showMessage('Boletim salvo com sucesso!', 'success');
        }

        this.salvarBoletins();
        this.loadBoletins();
    }

    salvarBoletins() {
        localStorage.setItem('suasBoletins', JSON.stringify(this.boletins));
    }

    loadBoletins() {
        this.loadPreviewOptions();
        this.loadHistorico();
    }

    formatMonth(monthStr) {
        const [year, month] = monthStr.split('-');
        const months = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        return `${months[parseInt(month) - 1]} de ${year}`;
    }

    setupBoletimPreview() {
        const select = document.getElementById('preview-month-select');
        if (select) {
            select.addEventListener('change', (e) => {
                const selectedMonth = e.target.value;
                if (selectedMonth) {
                    this.showBoletimPreview(selectedMonth);
                } else {
                    this.clearBoletimPreview();
                }
            });
        }
    }

    loadPreviewOptions() {
        const select = document.getElementById('preview-month-select');
        if (!select) return;

        select.innerHTML = '<option value="">Selecione um mês</option>';
        
        this.boletins
            .sort((a, b) => new Date(b.month) - new Date(a.month))
            .forEach(boletim => {
                const option = document.createElement('option');
                option.value = boletim.month;
                option.textContent = boletim.monthFormatted + (boletim.published ? ' ✓ Publicado' : '');
                select.appendChild(option);
            });
    }

    showBoletimPreview(month) {
        const boletim = this.boletins.find(b => b.month === month);
        if (!boletim) {
            this.clearBoletimPreview();
            return;
        }

        const previewContent = document.getElementById('boletim-preview-content');
        previewContent.innerHTML = this.renderBoletim(boletim);
        
        // Inicializar gráficos após renderizar
        setTimeout(() => this.initBoletimCharts(boletim), 100);
    }

    clearBoletimPreview() {
        const previewContent = document.getElementById('boletim-preview-content');
        previewContent.innerHTML = `
            <div class="empty-preview">
                <i class="fas fa-file-alt"></i>
                <h3>Nenhum boletim selecionado</h3>
                <p>Selecione um mês para visualizar o boletim</p>
            </div>
        `;
    }

    renderBoletim(boletim) {
        const totalBeneficios = boletim.auxilioNatalidade + boletim.auxilioAlimentacao + boletim.auxilioFuneral + boletim.auxilioTransporte + boletim.aluguelSocial;
        const totalAtendimentos = boletim.familiasAcompanhadas + boletim.atendimentosPaif + boletim.atendimentosCreas + boletim.visitasDomiciliares;
        const totalCadastro = boletim.novasInclusoes + boletim.atualizacoes + boletim.bpcConcedido + boletim.bolsaFamilia;
        const totalScfv = boletim.scfvCriancas + boletim.scfvAdolescentes + boletim.scfvAdultos + boletim.scfvIdosos;

        return `
            <div class="boletim-rendered" id="boletim-rendered">
                <div class="boletim-header-oficial">
                    <div class="boletim-logo">
                        <i class="fas fa-city"></i>
                    </div>
                    <div class="boletim-title">Prefeitura Municipal de Paragominas</div>
                    <div class="boletim-subtitle">Boletim da Vigilância Socioassistencial</div>
                    <div class="boletim-period">${boletim.monthFormatted}</div>
                </div>

                <div class="boletim-content">
                    <!-- Cards Principais -->
                    <div class="boletim-cards-grid">
                        <div class="boletim-card beneficios">
                            <div class="boletim-card-icon">
                                <i class="fas fa-hand-holding-heart"></i>
                            </div>
                            <div class="boletim-card-number">${totalBeneficios}</div>
                            <div class="boletim-card-label">Benefícios Eventuais</div>
                            <div class="boletim-card-sublabel">Total concedidos</div>
                        </div>

                        <div class="boletim-card atendimentos">
                            <div class="boletim-card-icon">
                                <i class="fas fa-users"></i>
                            </div>
                            <div class="boletim-card-number">${totalAtendimentos}</div>
                            <div class="boletim-card-label">Atendimentos</div>
                            <div class="boletim-card-sublabel">Famílias e indivíduos</div>
                        </div>

                        <div class="boletim-card cadastro">
                            <div class="boletim-card-icon">
                                <i class="fas fa-id-card"></i>
                            </div>
                            <div class="boletim-card-number">${totalCadastro}</div>
                            <div class="boletim-card-label">Cadastro Único</div>
                            <div class="boletim-card-sublabel">Inclusões e atualizações</div>
                        </div>

                        <div class="boletim-card scfv">
                            <div class="boletim-card-icon">
                                <i class="fas fa-graduation-cap"></i>
                            </div>
                            <div class="boletim-card-number">${totalScfv}</div>
                            <div class="boletim-card-label">SCFV</div>
                            <div class="boletim-card-sublabel">Pessoas atendidas</div>
                        </div>

                        <div class="boletim-card recursos">
                            <div class="boletim-card-icon">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="boletim-card-number">${totalScfv}</div>
                            <div class="boletim-card-label">SCFV</div>
                            <div class="boletim-card-sublabel">Pessoas atendidas</div>
                        </div>
                    </div>

                    <!-- Seção Detalhada de Benefícios -->
                    <div class="boletim-section">
                        <h3 class="boletim-section-title">
                            <i class="fas fa-hand-holding-heart"></i>
                            Benefícios Eventuais Detalhados
                        </h3>
                        <div class="boletim-cards-grid">
                            <div class="boletim-card">
                                <div class="boletim-card-number">${boletim.auxilioFuneral}</div>
                                <div class="boletim-card-label">Auxílio Funeral</div>
                            </div>
                            <div class="boletim-card">
                                <div class="boletim-card-number">${boletim.cestaBasica}</div>
                                <div class="boletim-card-label">Cestas Básicas</div>
                            </div>
                            <div class="boletim-card">
                                <div class="boletim-card-number">${boletim.auxilioNatalidade}</div>
                                <div class="boletim-card-label">Auxílio Natalidade</div>
                            </div>
                            <div class="boletim-card">
                                <div class="boletim-card-number">${boletim.emissaoCertidoes}</div>
                                <div class="boletim-card-label">Emissão de Certidões</div>
                            </div>
                        </div>
                    </div>

                    <!-- Gráficos -->
                    <div class="boletim-section">
                        <h3 class="boletim-section-title">
                            <i class="fas fa-chart-bar"></i>
                            Análise Visual dos Dados
                        </h3>
                        <div class="boletim-charts">
                            <div class="boletim-chart">
                                <h4>Distribuição de Benefícios</h4>
                                <canvas id="chart-beneficios-boletim"></canvas>
                            </div>
                            <div class="boletim-chart">
                                <h4>SCFV por Faixa Etária</h4>
                                <canvas id="chart-scfv-boletim"></canvas>
                            </div>
                            <div class="boletim-chart">
                                <h4>Recursos por Origem</h4>
                                <canvas id="chart-recursos-boletim"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    initBoletimCharts(boletim) {
        // Registrar o plugin datalabels se disponível
        if (window.ChartDataLabels) {
            Chart.register(ChartDataLabels);
        }

        // Gráfico de Benefícios
        const ctxBeneficios = document.getElementById('chart-beneficios-boletim');
        if (ctxBeneficios) {
            new Chart(ctxBeneficios, {
                type: 'doughnut',
                data: {
                    labels: ['Auxílio Funeral', 'Cestas Básicas', 'Auxílio Natalidade', 'Emissão de Certidões'],
                    datasets: [{
                        data: [boletim.auxilioFuneral, boletim.cestaBasica, boletim.auxilioNatalidade, boletim.emissaoCertidoes],
                        backgroundColor: ['#e74c3c', '#f39c12', '#3498db', '#2ecc71']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return context.label + ': ' + context.parsed;
                                }
                            }
                        },
                        datalabels: {
                            display: true,
                            color: 'white',
                            font: {
                                weight: 'bold',
                                size: 14
                            },
                            formatter: (value) => {
                                return value > 0 ? value : '';
                            }
                        }
                    }
                },
                plugins: window.ChartDataLabels ? [ChartDataLabels] : []
            });
        }

        // Gráfico SCFV
        const ctxScfv = document.getElementById('chart-scfv-boletim');
        if (ctxScfv) {
            new Chart(ctxScfv, {
                type: 'bar',
                data: {
                    labels: ['Crianças\n(0-12)', 'Adolescentes\n(13-17)', 'Adultos\n(18-59)', 'Idosos\n(60+)'],
                    datasets: [{
                        label: 'Pessoas Atendidas',
                        data: [boletim.scfvCriancas, boletim.scfvAdolescentes, boletim.scfvAdultos, boletim.scfvIdosos],
                        backgroundColor: '#2ecc71'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return context.label + ': ' + context.parsed.y + ' pessoas';
                                }
                            }
                        },
                        datalabels: {
                            anchor: 'end',
                            align: 'top',
                            color: '#2c3e50',
                            font: {
                                weight: 'bold',
                                size: 12
                            },
                            formatter: (value) => {
                                return value > 0 ? value : '';
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                },
                plugins: window.ChartDataLabels ? [ChartDataLabels] : []
            });
        }

        // Gráfico de Recursos
        const ctxRecursos = document.getElementById('chart-recursos-boletim');
        if (ctxRecursos) {
            new Chart(ctxRecursos, {
                type: 'pie',
                data: {
                    labels: ['Federal', 'Estadual', 'Municipal'],
                    datasets: [{
                        backgroundColor: ['#3498db', '#f39c12', '#2ecc71']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const value = context.parsed;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                                    return context.label + ': R$ ' + value.toLocaleString('pt-BR', {minimumFractionDigits: 2}) + ' (' + percentage + '%)';
                                }
                            }
                        },
                        datalabels: {
                            display: true,
                            color: 'white',
                            font: {
                                weight: 'bold',
                                size: 12
                            },
                            formatter: (value, context) => {
                                if (value === 0) return '';
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? ((value / total) * 100).toFixed(0) : 0;
                                return percentage + '%';
                            }
                        }
                    }
                },
                plugins: window.ChartDataLabels ? [ChartDataLabels] : []
            });
        }
    }

    setupBoletimSearch() {
        const searchInput = document.getElementById('search-boletins');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filtrarBoletins(e.target.value);
            });
        }
    }

    loadHistorico() {
        const historicoGrid = document.getElementById('historico-grid');
        if (!historicoGrid) return;

        if (this.boletins.length === 0) {
            historicoGrid.innerHTML = `
                <div class="empty-historico">
                    <i class="fas fa-history"></i>
                    <h3>Nenhum boletim gerado</h3>
                    <p>Crie o primeiro boletim na aba "Inserir Dados"</p>
                </div>
            `;
            return;
        }

        historicoGrid.innerHTML = this.boletins
            .sort((a, b) => new Date(b.month) - new Date(a.month))
            .map(boletim => this.renderHistoricoItem(boletim))
            .join('');
    }

    renderHistoricoItem(boletim) {
        const totalBeneficios = boletim.auxilioNatalidade + boletim.auxilioAlimentacao + boletim.auxilioFuneral + boletim.auxilioTransporte + boletim.aluguelSocial;
        const totalAtendimentos = boletim.familiasAcompanhadas + boletim.atendimentosPaif + boletim.atendimentosCreas;

        return `
            <div class="historico-item" onclick="suas.visualizarBoletimHistorico('${boletim.month}')">
                <div class="historico-item-header">
                    <div class="historico-item-title">${boletim.monthFormatted}</div>
                    <div class="historico-item-date">${new Date(boletim.updatedAt).toLocaleDateString('pt-BR')}</div>
                </div>
                <div class="historico-item-stats">
                    <div class="historico-stat">
                        <div class="historico-stat-number">${totalBeneficios}</div>
                        <div class="historico-stat-label">Benefícios</div>
                    </div>
                    <div class="historico-stat">
                        <div class="historico-stat-number">${totalAtendimentos}</div>
                        <div class="historico-stat-label">Atendimentos</div>
                    </div>
                    <div class="historico-stat">
                        <div class="historico-stat-number">${boletim.scfvCriancas + boletim.scfvAdolescentes + boletim.scfvAdultos + boletim.scfvIdosos}</div>
                        <div class="historico-stat-label">Recursos</div>
                    </div>
                    <div class="historico-stat">
                        <div class="historico-stat-number">${boletim.scfvCriancas + boletim.scfvAdolescentes + boletim.scfvAdultos + boletim.scfvIdosos}</div>
                        <div class="historico-stat-label">SCFV</div>
                    </div>
                </div>
                <div class="historico-item-actions">
                    <button class="btn-action btn-view" onclick="event.stopPropagation(); suas.editarBoletimMensal('${boletim.month}')" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="event.stopPropagation(); suas.excluirBoletimMensal('${boletim.month}')" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    visualizarBoletimHistorico(month) {
        // Mudar para a aba preview e selecionar o mês
        this.showBoletimTab('preview');
        const select = document.getElementById('preview-month-select');
        if (select) {
            select.value = month;
            this.showBoletimPreview(month);
        }
    }

    editarBoletimMensal(month) {
        const boletim = this.boletins.find(b => b.month === month);
        if (boletim) {
            this.fillBoletimForm(boletim);
            this.showBoletimTab('form');
        }
    }

    fillBoletimForm(boletim) {
        document.getElementById('boletim-month').value = boletim.month;
        document.getElementById('auxilio-funeral').value = boletim.auxilioFuneral || 0;
        document.getElementById('cesta-basica').value = boletim.cestaBasica || 0;
        document.getElementById('auxilio-natalidade').value = boletim.auxilioNatalidade || 0;
        document.getElementById('emissao-certidoes').value = boletim.emissaoCertidoes || 0;
        
        document.getElementById('familias-acompanhadas').value = boletim.familiasAcompanhadas || 0;
        document.getElementById('atendimentos-paif').value = boletim.atendimentosPaif || 0;
        document.getElementById('atendimentos-creas').value = boletim.atendimentosCreas || 0;
        document.getElementById('visitas-domiciliares').value = boletim.visitasDomiciliares || 0;
        document.getElementById('encaminhamentos').value = boletim.encaminhamentos || 0;
        
        document.getElementById('novas-inclusoes').value = boletim.novasInclusoes || 0;
        document.getElementById('atualizacoes').value = boletim.atualizacoes || 0;
        document.getElementById('bpc-concedido').value = boletim.bpcConcedido || 0;
        document.getElementById('bolsa-familia').value = boletim.bolsaFamilia || 0;
        
        document.getElementById('scfv-criancas').value = boletim.scfvCriancas || 0;
        document.getElementById('scfv-adolescentes').value = boletim.scfvAdolescentes || 0;
        document.getElementById('scfv-adultos').value = boletim.scfvAdultos || 0;
        document.getElementById('scfv-idosos').value = boletim.scfvIdosos || 0;
        
        
        this.calculateTotalRecursos();
    }

    excluirBoletimMensal(month) {
        const boletim = this.boletins.find(b => b.month === month);
        if (boletim && confirm(`Tem certeza que deseja excluir o boletim de ${boletim.monthFormatted}?`)) {
            this.boletins = this.boletins.filter(b => b.month !== month);
            this.salvarBoletins();
            this.loadBoletins();
            this.showMessage('Boletim excluído com sucesso!', 'success');
        }
    }

    filtrarBoletins(termo) {
        const items = document.querySelectorAll('.historico-item');
        const termoBusca = termo.toLowerCase();
        
        items.forEach(item => {
            const texto = item.textContent.toLowerCase();
            item.style.display = texto.includes(termoBusca) ? '' : 'none';
        });
    }

    limparFormularioBoletim() {
        document.getElementById('boletim-mensal-form').reset();
        this.setCurrentMonth();
        document.getElementById('total-recursos').value = '0.00';
    }

    gerarBoletim() {
        // Salvar primeiro, depois gerar preview
        this.salvarBoletimMensal();
        setTimeout(() => {
            const month = document.getElementById('boletim-month').value;
            if (month) {
                this.showBoletimTab('preview');
                const select = document.getElementById('preview-month-select');
                if (select) {
                    select.value = month;
                    this.showBoletimPreview(month);
                }
            }
        }, 500);
    }

    async exportarBoletimPDF() {
        const selectedMonth = document.getElementById('preview-month-select').value;
        if (!selectedMonth) {
            this.showMessage('Selecione um boletim para exportar', 'warning');
            return;
        }

        const boletim = this.boletins.find(b => b.month === selectedMonth);
        if (!boletim) return;

        try {
            const element = document.getElementById('boletim-rendered');
            if (!element) {
                this.showMessage('Erro ao encontrar o boletim para exportar', 'error');
                return;
            }

            this.showMessage('Gerando PDF...', 'info');
            
            // Aguardar um pouco para garantir que os gráficos estão renderizados
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Usar html2canvas para capturar o elemento
            const canvas = await html2canvas(element, {
                scale: 1.5,
                useCORS: true,
                allowTaint: false,
                backgroundColor: '#ffffff',
                height: element.offsetHeight,
                width: element.offsetWidth,
                scrollX: 0,
                scrollY: 0
            });
            
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            
            // Usar formato A4
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const pdfWidth = 210; // A4 width in mm
            const pdfHeight = 297; // A4 height in mm
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            
            // Calcular proporções
            const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);
            const scaledWidth = imgWidth * ratio;
            const scaledHeight = imgHeight * ratio;
            
            const x = (pdfWidth - scaledWidth) / 2;
            const y = 10;

            pdf.addImage(imgData, 'JPEG', x, y, scaledWidth, scaledHeight);
            
            const fileName = `Boletim_SUAS_${boletim.monthFormatted.replace(/\s/g, '_').replace(/[^\w\s]/gi, '')}.pdf`;
            pdf.save(fileName);
            
            this.showMessage('PDF gerado com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            this.showMessage('Erro ao gerar PDF: ' + error.message, 'error');
        }
    }

    // Adicionar funcionalidade de publicar
    publicarBoletim() {
        const selectedMonth = document.getElementById('preview-month-select').value;
        if (!selectedMonth) {
            this.showMessage('Selecione um boletim para publicar', 'warning');
            return;
        }

        const boletimIndex = this.boletins.findIndex(b => b.month === selectedMonth);
        if (boletimIndex === -1) return;

        const boletim = this.boletins[boletimIndex];
        
        // Marcar como publicado e adicionar ao sistema de posts
        if (!boletim.published) {
            boletim.published = true;
            boletim.publishedAt = new Date().toISOString();
            boletim.publishedBy = this.getCurrentUser() || 'Sistema';
            
            // Criar post especial com design exclusivo
            const post = {
                id: Date.now(),
                title: `📊 Boletim da Vigilância Socioassistencial - ${boletim.monthFormatted}`,
                content: this.generateBoletimPostContent(boletim),
                unit: 'geral',
                author: boletim.publishedBy,
                images: [],
                date: new Date().toISOString(),
                dateFormatted: new Date().toLocaleDateString('pt-BR'),
                boletimId: boletim.id,
                isBoletim: true,
                isBoletimPost: true // Flag especial para renderização diferente
            };

            this.posts.unshift(post);
            this.salvarPosts();
            this.salvarBoletins();
            
            this.showMessage('Boletim publicado com sucesso! Agora está disponível na página inicial.', 'success');
            this.loadPreviewOptions();
        } else {
            this.showMessage('Este boletim já foi publicado', 'info');
        }
    }

    generateBoletimSummary(boletim) {
        const totalBeneficios = boletim.auxilioNatalidade + boletim.auxilioAlimentacao + boletim.auxilioFuneral + boletim.auxilioTransporte + boletim.aluguelSocial;
        const totalAtendimentos = boletim.familiasAcompanhadas + boletim.atendimentosPaif + boletim.atendimentosCreas + boletim.visitasDomiciliares;
        const totalScfv = boletim.scfvCriancas + boletim.scfvAdolescentes + boletim.scfvAdultos + boletim.scfvIdosos;
        
        return `📊 Resultados da Vigilância Socioassistencial de ${boletim.monthFormatted}

🤝 Benefícios Eventuais: ${totalBeneficios} benefícios concedidos
👨‍👩‍👧‍👦 Atendimentos: ${totalAtendimentos} famílias e indivíduos atendidos  
📋 Cadastro Único: ${boletim.novasInclusoes + boletim.atualizacoes + boletim.bpcConcedido + boletim.bolsaFamilia} registros processados
🎓 SCFV: ${totalScfv} pessoas atendidas nos serviços de convivência

Confira os dados completos na seção Boletim Mensal do sistema.`;
    }

    generateBoletimPostContent(boletim) {
        const totalBeneficios = boletim.auxilioNatalidade + boletim.auxilioAlimentacao + boletim.auxilioFuneral + boletim.auxilioTransporte + boletim.aluguelSocial;
        const totalAtendimentos = boletim.familiasAcompanhadas + boletim.atendimentosPaif + boletim.atendimentosCreas + boletim.visitasDomiciliares;
        const totalCadastro = boletim.novasInclusoes + boletim.atualizacoes + boletim.bpcConcedido + boletim.bolsaFamilia;
        const totalScfv = boletim.scfvCriancas + boletim.scfvAdolescentes + boletim.scfvAdultos + boletim.scfvIdosos;

        return `
            <div class="boletim-post-special">
                <div class="boletim-post-header">
                    <div class="boletim-post-logo">
                        <img src="logo paragominas prefeitura.png" alt="Prefeitura de Paragominas" class="prefeitura-logo">
                    </div>
                    <div class="boletim-post-title-section">
                        <h2>Prefeitura Municipal de Paragominas</h2>
                        <h3>Boletim da Vigilância Socioassistencial</h3>
                        <div class="boletim-post-period">${boletim.monthFormatted}</div>
                    </div>
                </div>

                <div class="boletim-post-intro">
                    <p><strong>Confira os principais resultados e impactos dos serviços socioassistenciais prestados à população de Paragominas no mês de referência:</strong></p>
                </div>

                <div class="boletim-post-sections">
                    <!-- Benefícios Eventuais -->
                    <div class="boletim-post-section beneficios">
                        <div class="section-header">
                            <div class="section-icon">
                                <i class="fas fa-hand-holding-heart"></i>
                            </div>
                            <div class="section-info">
                                <h4>Benefícios Eventuais</h4>
                                <div class="section-number">${totalBeneficios}</div>
                                <span>Total de benefícios concedidos</span>
                            </div>
                        </div>
                        <div class="section-details">
                            <div class="detail-item">
                                <i class="fas fa-baby"></i>
                                <span>${boletim.auxilioNatalidade || 0} Auxílio Natalidade (Kit Enxoval)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-shopping-basket"></i>
                                <span>${boletim.auxilioAlimentacao || 0} Auxílio Alimentação (Cesta Básica)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-cross"></i>
                                <span>${boletim.auxilioFuneral || 0} Auxílio Funeral</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-bus"></i>
                                <span>${boletim.auxilioTransporte || 0} Auxílio Transporte (Passagens)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-home"></i>
                                <span>${boletim.aluguelSocial || 0} Aluguel Social</span>
                            </div>
                        </div>
                        <div class="section-description">
                            <p>Os <strong>Benefícios Eventuais</strong> são direitos constitucionais que visam atender necessidades imediatas e urgentes das famílias em situação de vulnerabilidade social temporária, garantindo dignidade e proteção social.</p>
                        </div>
                    </div>

                    <!-- Atendimentos -->
                    <div class="boletim-post-section atendimentos">
                        <div class="section-header">
                            <div class="section-icon">
                                <i class="fas fa-users"></i>
                            </div>
                            <div class="section-info">
                                <h4>Atendimentos e Acompanhamentos</h4>
                                <div class="section-number">${totalAtendimentos}</div>
                                <span>Famílias e indivíduos atendidos</span>
                            </div>
                        </div>
                        <div class="section-details">
                            <div class="detail-item">
                                <i class="fas fa-home"></i>
                                <span>${boletim.familiasAcompanhadas} Famílias Acompanhadas</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-handshake"></i>
                                <span>${boletim.atendimentosPaif} Atendimentos PAIF</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-shield-alt"></i>
                                <span>${boletim.atendimentosCreas} Atendimentos CREAS</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-door-open"></i>
                                <span>${boletim.visitasDomiciliares} Visitas Domiciliares</span>
                            </div>
                        </div>
                        <div class="section-description">
                            <p>Os <strong>Atendimentos</strong> representam o trabalho direto com famílias através do PAIF (Proteção Básica) e CREAS (Proteção Especial), fortalecendo vínculos familiares e comunitários, prevenindo situações de risco e promovendo a autonomia.</p>
                        </div>
                    </div>

                    <!-- Cadastro Único -->
                    <div class="boletim-post-section cadastro">
                        <div class="section-header">
                            <div class="section-icon">
                                <i class="fas fa-id-card"></i>
                            </div>
                            <div class="section-info">
                                <h4>Cadastro Único</h4>
                                <div class="section-number">${totalCadastro}</div>
                                <span>Registros processados</span>
                            </div>
                        </div>
                        <div class="section-details">
                            <div class="detail-item">
                                <i class="fas fa-user-plus"></i>
                                <span>${boletim.novasInclusoes} Novas Inclusões</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-sync-alt"></i>
                                <span>${boletim.atualizacoes} Atualizações</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-wheelchair"></i>
                                <span>${boletim.bpcConcedido} BPC Concedidos</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-graduation-cap"></i>
                                <span>${boletim.bolsaFamilia} Bolsa Família</span>
                            </div>
                        </div>
                        <div class="section-description">
                            <p>O <strong>Cadastro Único</strong> é a porta de entrada para programas sociais do governo federal, identificando e caracterizando famílias de baixa renda, permitindo o acesso a políticas públicas de transferência de renda, habitação, saúde e educação.</p>
                        </div>
                    </div>

                    <!-- SCFV -->
                    <div class="boletim-post-section scfv">
                        <div class="section-header">
                            <div class="section-icon">
                                <i class="fas fa-graduation-cap"></i>
                            </div>
                            <div class="section-info">
                                <h4>SCFV - Serviço de Convivência</h4>
                                <div class="section-number">${totalScfv}</div>
                                <span>Pessoas atendidas</span>
                            </div>
                        </div>
                        <div class="section-details">
                            <div class="detail-item">
                                <i class="fas fa-child"></i>
                                <span>${boletim.scfvCriancas} Crianças (0-12 anos)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-running"></i>
                                <span>${boletim.scfvAdolescentes} Adolescentes (13-17 anos)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-user"></i>
                                <span>${boletim.scfvAdultos} Adultos (18-59 anos)</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-user-friends"></i>
                                <span>${boletim.scfvIdosos} Idosos (60+ anos)</span>
                            </div>
                        </div>
                        <div class="section-description">
                            <p>O <strong>SCFV</strong> promove a convivência social, participação cidadã e desenvolvimento do protagonismo através de atividades socioeducativas organizadas por faixas etárias, fortalecendo vínculos e prevenindo situações de risco social.</p>
                        </div>
                    </div>

                </div>

                <div class="boletim-post-footer">
                    <div class="footer-message">
                        <i class="fas fa-heart"></i>
                        <p><strong>A Vigilância Socioassistencial</strong> monitora, avalia e produz informações sobre os serviços, programas e benefícios da Política de Assistência Social, contribuindo para a efetivação dos direitos socioassistenciais e qualificação da gestão do SUAS.</p>
                    </div>
                    <div class="footer-cta">
                        <p>📋 <em>Para mais detalhes, acesse a seção "Boletim Mensal" no sistema.</em></p>
                    </div>
                </div>
            </div>
        `;
    }
}

// Funções globais para botões
function showSection(sectionId) {
    suas.showSection(sectionId);
}

function exportarDados() {
    suas.exportarDados();
}

function gerarRelatorioCompleto() {
    suas.gerarRelatorioCompleto();
}

function atualizarGraficos() {
    suas.updateCharts();
    suas.showMessage('Gráficos atualizados!', 'success');
}

function showCreatePost() {
    const currentUser = suas.getCurrentUser();
    if (!currentUser) {
        suas.showMessage('Por favor, identifique-se primeiro', 'warning');
        suas.showUserPrompt();
        return;
    }
    
    // Preencher automaticamente o nome do usuário
    const authorInput = document.getElementById('post-author');
    if (authorInput && currentUser) {
        authorInput.value = currentUser;
    }
    
    // Garantir que o modal está resetado
    suas.resetPostModal();
    
    const modal = document.getElementById('post-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeModal(modalId) {
    suas.closeModal(modalId);
}

function exportarUsuarios() {
    suas.exportarUsuarios();
}

// Inicializar sistema
const suas = new SuasSystem();


// adicionar secretaria SEMDES; CADASTRO UNICO 
//Mudar para Equipamentos



//atualizar boletim 
//total de familias desligadas do acompanhamneto do paif durante o mes de referencia 
//quantitativo de demanda reprimida no mês de referencia(talvez)
//ppi no boletim mensal
