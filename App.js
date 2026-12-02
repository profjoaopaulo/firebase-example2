import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import {
  PaperProvider,
  MD3LightTheme,
  Appbar,
  Card,
  Text,
  TextInput,
  Button,
  IconButton,
  HelperText,
} from 'react-native-paper';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
// Importa a referência ao banco criada no arquivo firebase.js.
import { db } from './firebase';

// Funções específicas do módulo Firestore usadas pelas operações CRUD.
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from 'firebase/firestore';

// Nome da coleção usada no Firestore. Dentro dela cada livro é um documento.
const COLLECTION_NAME = 'books';

const App = () => {
  const [books, setBooks] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    /*
     * CRUD - READ:
     * collection(db, COLLECTION_NAME) cria uma referência para a coleção "books".
     * onSnapshot inicia um listener em tempo real: sempre que um documento é
     * criado, alterado ou excluído no Firebase, esta função é executada.
     */
    const unsubscribe = onSnapshot(
      collection(db, COLLECTION_NAME),
      (snapshot) => {
        // Cada documento do snapshot vira um objeto usado pela interface.
        const bookList = snapshot.docs.map((item) => {
          // item.data() contém os campos armazenados no documento.
          const data = item.data();
          return {
            // item.id é o identificador único gerado pelo Firestore.
            id: item.id,
            titulo: data.titulo ?? data.title ?? '',
            autor: data.autor ?? '',
            quantidade: Number.isFinite(Number(data.quantidade))
              ? Number(data.quantidade)
              : 0,
          };
        });
        setBooks(bookList);
        setErrorMsg('');
      },
      (error) => {
        // Segunda função de onSnapshot: é chamada se houver erro de leitura ou conexão.
        console.error('Erro ao ouvir mudanças nos livros:', error);
        setErrorMsg('Não foi possível sincronizar os livros com o Firestore.');
      }
    );

    // Cancela o listener quando o componente deixa de existir para evitar vazamento de memória.
    return () => unsubscribe();
  }, []);

  const clearForm = () => {
    setTitulo('');
    setAutor('');
    setQuantidade('');
    setSelectedBook(null);
    setErrorMsg('');
  };

  const validateAndParseForm = () => {
    const qtdInt = parseInt(quantidade, 10);

    if (!titulo.trim() || !autor.trim()) {
      setErrorMsg('Preencha o título e o autor do livro.');
      return null;
    }

    if (Number.isNaN(qtdInt) || qtdInt < 0) {
      setErrorMsg('Informe uma quantidade de exemplares válida (0 ou maior).');
      return null;
    }

    setErrorMsg('');
    return {
      titulo: titulo.trim(),
      autor: autor.trim(),
      quantidade: qtdInt,
    };
  };

  /*
   * CRUD - CREATE:
   * addDoc cria um novo documento com um ID gerado automaticamente pelo Firebase.
   * O segundo argumento é o objeto contendo os campos que serão armazenados.
   */
  const addBook = async () => {
    const payload = validateAndParseForm();
    if (!payload) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, COLLECTION_NAME), payload);
      clearForm();
    } catch (error) {
      console.error('Erro ao adicionar livro:', error);
      setErrorMsg('Erro ao adicionar livro no Firestore.');
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * CRUD - UPDATE:
   * Primeiro é obtida a referência do documento selecionado e depois apenas
   * os campos informados em payload são atualizados com updateDoc.
   */
  const updateBook = async () => {
    if (!selectedBook) return;

    const payload = validateAndParseForm();
    if (!payload) return;

    setSubmitting(true);
    try {
      // doc(db, coleção, ID) aponta para um documento específico da coleção.
      const docRef = doc(db, COLLECTION_NAME, selectedBook.id);
      // Atualiza os dados existentes sem criar um novo documento.
      await updateDoc(docRef, payload);
      clearForm();
    } catch (error) {
      console.error('Erro ao atualizar livro:', error);
      setErrorMsg('Erro ao atualizar livro no Firestore.');
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * CRUD - DELETE:
   * A referência identifica exatamente o documento recebido pela FlatList.
   * deleteDoc remove esse documento da coleção "books".
   */
  const deleteBook = async (id) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
      if (selectedBook?.id === id) {
        clearForm();
      }
    } catch (error) {
      console.error('Erro ao excluir livro:', error);
      setErrorMsg('Erro ao excluir livro no Firestore.');
    }
  };

  const startEdit = (book) => {
    setSelectedBook(book);
    setTitulo(book.titulo);
    setAutor(book.autor);
    setQuantidade(String(book.quantidade));
    setErrorMsg('');
  };

  return (
    <SafeAreaProvider>
      <PaperProvider theme={MD3LightTheme}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
          <Appbar.Header elevated>
            <Appbar.Content title="Acervo de Livros" subtitle="Cloud Firestore • books" />
          </Appbar.Header>

          <View style={styles.content}>
            <Card style={styles.formCard} mode="outlined">
              <Card.Title
                title={selectedBook ? 'Editar Livro' : 'Cadastrar Livro'}
                subtitle={
                  selectedBook
                    ? `ID do documento: ${selectedBook.id}`
                    : 'Título, autor e exemplares'
                }
              />
              <Card.Content>
                <TextInput
                  mode="outlined"
                  label="Título do livro"
                  value={titulo}
                  onChangeText={setTitulo}
                  style={styles.input}
                />
                <TextInput
                  mode="outlined"
                  label="Autor"
                  value={autor}
                  onChangeText={setAutor}
                  style={styles.input}
                />
                <TextInput
                  mode="outlined"
                  label="Quantidade de exemplares"
                  value={quantidade}
                  onChangeText={setQuantidade}
                  keyboardType="numeric"
                  style={styles.input}
                />

                {errorMsg ? (
                  <HelperText type="error" visible={Boolean(errorMsg)}>
                    {errorMsg}
                  </HelperText>
                ) : null}

                <View style={styles.formActions}>
                  <Button
                    mode="contained"
                    icon={selectedBook ? 'content-save' : 'book-plus'}
                    onPress={selectedBook ? updateBook : addBook}
                    loading={submitting}
                    disabled={submitting}
                    style={styles.primaryButton}
                  >
                    {selectedBook ? 'Atualizar Livro' : 'Adicionar Livro'}
                  </Button>

                  {selectedBook ? (
                    <Button mode="outlined" onPress={clearForm} disabled={submitting}>
                      Cancelar
                    </Button>
                  ) : null}
                </View>
              </Card.Content>
            </Card>

            <Text variant="titleMedium" style={styles.listTitle}>
              Lista de Livros ({books.length})
            </Text>

            <FlatList
              data={books}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <Text variant="bodyMedium" style={styles.emptyText}>
                  Nenhum livro cadastrado na coleção &ldquo;books&rdquo;.
                </Text>
              }
              renderItem={({ item }) => (
                <Card style={styles.itemCard} mode="elevated">
                  <Card.Content style={styles.itemRow}>
                    <View style={styles.itemInfo}>
                      <Text variant="titleMedium">{item.titulo}</Text>
                      <Text variant="bodyMedium" style={styles.metaText}>
                        Autor: {item.autor || 'Não informado'}
                      </Text>
                      <Text variant="bodySmall" style={styles.metaText}>
                        Exemplares: {item.quantidade}
                      </Text>
                    </View>
                    <View style={styles.itemActions}>
                      <IconButton
                        icon="pencil"
                        mode="contained-tonal"
                        onPress={() => startEdit(item)}
                        accessibilityLabel={`Editar ${item.titulo}`}
                      />
                      <IconButton
                        icon="delete"
                        mode="contained-tonal"
                        onPress={() => deleteBook(item.id)}
                        accessibilityLabel={`Excluir ${item.titulo}`}
                      />
                    </View>
                  </Card.Content>
                </Card>
              )}
            />
          </View>
        </SafeAreaView>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  formCard: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 10,
  },
  formActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  primaryButton: {
    flex: 1,
  },
  listTitle: {
    marginBottom: 8,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 16,
    gap: 10,
  },
  itemCard: {
    borderRadius: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemInfo: {
    flex: 1,
    paddingRight: 8,
  },
  metaText: {
    opacity: 0.78,
    marginTop: 2,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 24,
  },
});

export default App;
