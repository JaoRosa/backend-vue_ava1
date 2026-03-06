(function () {
  const { createApp, reactive, ref, onMounted } = Vue;

  createApp({
    setup() {
      const form = reactive({ nome: '', email: '', cursoId: '' });
      const cursos = ref([]);
      const filtered = ref([]);
      const search = ref('');
      const errors = reactive({ nome: '', email: '', cursoId: '' });
      const submitting = ref(false);
      const message = ref('');
      const success = ref(false);
      const registrations = ref([]); // últimas matrículas exibidas

      function clearErrors() {
        errors.nome = '';
        errors.email = '';
        errors.cursoId = '';
        message.value = '';
      }

      function validate() {
        clearErrors();
        let ok = true;
        if (!form.nome || form.nome.trim().length < 3) {
          errors.nome = 'Nome inválido (mínimo 3 caracteres)';
          ok = false;
        }
        const emailRe = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
        if (!form.email || !emailRe.test(form.email)) {
          errors.email = 'E-mail inválido';
          ok = false;
        }
        if (!form.cursoId) {
          errors.cursoId = 'Selecione um curso';
          ok = false;
        }
        return ok;
      }

      async function onSubmit() {
        if (!validate()) return;
        submitting.value = true;
        try {
          const payload = { nome: form.nome.trim(), email: form.email.trim(), cursoId: Number(form.cursoId) };
          // try posting to available ports
          let res = null;
          for (const p of [3000, 3001]) {
            try {
              res = await fetch(`http://localhost:${p}/matricula`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
              });
              if (res) break;
            } catch (e) {
              res = null;
            }
          }
          const body = res ? await res.json() : { error: 'Sem resposta da API' };
          if (res.ok) {
            message.value = body.message || 'Matrícula enviada com sucesso';
            success.value = true;
            // adicionar na lista local de matrículas para exibição
            registrations.value.unshift({
              nome: payload.nome,
              email: payload.email,
              cursoId: payload.cursoId,
              cursoNome: (cursos.value.find(c => c.id === payload.cursoId) || {}).nome || '—',
              timestamp: new Date().toISOString()
            });
            // limpar formulário
            form.nome = '';
            form.email = '';
            form.cursoId = '';
          } else {
            message.value = body.error || 'Erro ao enviar matrícula';
            success.value = false;
          }
        } catch (err) {
          message.value = 'Erro de comunicação com o servidor';
          success.value = false;
        } finally {
          submitting.value = false;
        }
      }

      function applyFilter() {
        const q = String(search.value || '').trim().toLowerCase();
        if (!q) {
          filtered.value = cursos.value.slice();
        } else {
          filtered.value = cursos.value.filter(c => String(c.nome).toLowerCase().includes(q));
        }
      }

      async function fetchCursos() {
        const ports = [3000, 3001];
        for (const p of ports) {
          try {
            const res = await fetch(`http://localhost:${p}/cursos`, { cache: 'no-store' });
            if (!res.ok) throw new Error('bad response');
            const data = await res.json();
            return { data, port: p };
          } catch (e) {
            // try next
          }
        }
        return null;
      }

      onMounted(async () => {
        const result = await fetchCursos();
        if (result && result.data) {
          cursos.value = result.data;
          applyFilter();
          message.value = '';
        } else {
          cursos.value = [{ id: 0, nome: 'Erro ao carregar cursos' }];
          filtered.value = cursos.value.slice();
          message.value = 'Erro ao conectar à API. Verifique se o servidor está rodando.';
          success.value = false;
        }
      });

      // reagir mudança de busca
      const stopWatch = Vue.watch ? Vue.watch(() => search.value, applyFilter) : null;

      return { form, cursos, filtered, search, errors, submitting, message, success, onSubmit, registrations };
    },
    template: `
      <div class="portal-root">
        <header class="portal-header">
          <div class="brand">
            <div class="logo">U</div>
            <div class="brand-text">
              <div class="title">Portal Acadêmico</div>
              <div class="subtitle">Universidade Exemplar</div>
            </div>
          </div>
          <div class="header-actions">
            <div class="user">Bem-vindo, visitante</div>
          </div>
        </header>

        <div class="portal-body">
          <aside class="sidebar">
            <div class="search">
              <input placeholder="Buscar cursos..." v-model="search" />
            </div>
            <nav class="course-list">
              <h3>Cursos</h3>
              <ul>
                <li v-for="c in filtered" :key="c.id">{{ c.nome }}</li>
              </ul>
            </nav>
          </aside>

          <main class="content">
            <section class="card">
              <h2>Nova Matrícula</h2>
              <form @submit.prevent="onSubmit" novalidate>
                <label>
                  Nome completo
                  <input v-model="form.nome" type="text" :class="{ invalid: errors.nome }" placeholder="Seu nome completo" />
                  <small v-if="errors.nome" class="error">{{ errors.nome }}</small>
                </label>

                <label>
                  E-mail
                  <input v-model="form.email" type="email" :class="{ invalid: errors.email }" placeholder="exemplo@dominio.com" />
                  <small v-if="errors.email" class="error">{{ errors.email }}</small>
                </label>

                <label>
                  Curso
                  <select v-model.number="form.cursoId" :class="{ invalid: errors.cursoId }">
                    <option value="">-- selecione --</option>
                    <option v-for="curso in cursos" :key="curso.id" :value="curso.id">{{ curso.nome }}</option>
                  </select>
                  <small v-if="errors.cursoId" class="error">{{ errors.cursoId }}</small>
                </label>

                <div class="actions">
                  <button :disabled="submitting">{{ submitting ? 'Enviando...' : 'Enviar matrícula' }}</button>
                </div>

                <div v-if="message" :class="['message', success ? 'success' : 'error']">{{ message }}</div>
              </form>
            </section>

            <section class="card registrations">
              <h3>Últimas Matrículas</h3>
              <table class="table">
                <thead>
                  <tr><th>Nome</th><th>E-mail</th><th>Curso</th><th>Hora</th></tr>
                </thead>
                <tbody>
                  <tr v-if="registrations.length === 0"><td colspan="4" class="muted">Nenhuma matrícula registrada ainda.</td></tr>
                  <tr v-for="(r, idx) in registrations.slice(0,10)" :key="idx">
                    <td>{{ r.nome }}</td>
                    <td>{{ r.email }}</td>
                    <td>{{ r.cursoNome }}</td>
                    <td>{{ new Date(r.timestamp).toLocaleString() }}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </main>
        </div>
      </div>
    `
  }).mount('#app');
})();
