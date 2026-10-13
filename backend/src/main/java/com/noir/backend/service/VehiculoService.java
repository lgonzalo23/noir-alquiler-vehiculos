package com.noir.backend.service;

import com.noir.backend.model.Categoria;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.CategoriaRepository;
import com.noir.backend.repository.VehiculoRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VehiculoService {

    private final VehiculoRepository vehiculoRepository;
    private final CategoriaRepository categoriaRepository;

    public VehiculoService(
            VehiculoRepository vehiculoRepository,
            CategoriaRepository categoriaRepository) {

        this.vehiculoRepository = vehiculoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<Vehiculo> listar() {
        return vehiculoRepository.findAll();
    }

    public Optional<Vehiculo> buscarPorId(Long id) {
        return vehiculoRepository.findById(id);
    }

    public List<Vehiculo> buscarPorMarca(String marca) {
        return vehiculoRepository.buscarPorMarca(marca);
    }

    public List<Vehiculo> buscarPorCategoria(String categoria) {
        return vehiculoRepository.buscarPorCategoria(categoria);
    }

    public Vehiculo guardar(Vehiculo vehiculo) {

        Long categoriaId = vehiculo.getCategoria().getId();

        Categoria categoria = categoriaRepository
                .findById(categoriaId)
                .orElseThrow();

        vehiculo.setCategoria(categoria);

        return vehiculoRepository.save(vehiculo);
    }

    public Vehiculo actualizar(Long id, Vehiculo vehiculo) {

        vehiculo.setId(id);

        Long categoriaId = vehiculo.getCategoria().getId();

        Categoria categoria = categoriaRepository
                .findById(categoriaId)
                .orElseThrow();

        vehiculo.setCategoria(categoria);

        return vehiculoRepository.save(vehiculo);
    }

    public void eliminar(Long id) {
        vehiculoRepository.deleteById(id);
    }
}